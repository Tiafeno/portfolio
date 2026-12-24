"""Prépare le modèle « Macintosh 128K » de Sketchfab pour le site.

- isole la vitre de l'écran dans un objet « glass », avec des coordonnées de texture
  qui vont de 0 à 1 d'un bord à l'autre, pour y afficher l'image ;
- recompresse les textures en WebP.

Usage : python3 scripts/prepare-model.py source.glb public/models/macintosh-128k.glb
Nécessite Pillow.
"""

import io
import json
import struct
import sys

from PIL import Image

COMPONENTS = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
FORMATS = {5123: 'H', 5125: 'I', 5126: 'f'}

source, target = sys.argv[1:3]
data = open(source, 'rb').read()
json_length = struct.unpack('<I', data[12:16])[0]
gltf = json.loads(data[20:20 + json_length])
binary = data[28 + json_length:]


def view_bytes(index):
    view = gltf['bufferViews'][index]
    start = view.get('byteOffset', 0)
    return binary[start:start + view['byteLength']]


def read(index):
    accessor = gltf['accessors'][index]
    view = gltf['bufferViews'][accessor['bufferView']]
    layout = '<' + FORMATS[accessor['componentType']] * COMPONENTS[accessor['type']]
    stride = view.get('byteStride', struct.calcsize(layout))
    start = view.get('byteOffset', 0) + accessor.get('byteOffset', 0)
    return [struct.unpack_from(layout, binary, start + i * stride) for i in range(accessor['count'])]


# --- La vitre : l'îlot de triangles vert très sombre et large de la façade ---
case = next(m for m in gltf['meshes'] if m['name'].startswith('Macintosh'))['primitives'][0]
positions = read(case['attributes']['POSITION'])
normals = read(case['attributes']['NORMAL'])
uvs = read(case['attributes']['TEXCOORD_0'])
indices = [i for (i,) in read(case['indices'])]
triangles = [tuple(indices[i:i + 3]) for i in range(0, len(indices), 3)]

parent = list(range(len(positions)))


def root(i):
    while parent[i] != i:
        parent[i] = parent[parent[i]]
        i = parent[i]
    return i


for a, b, c in triangles:
    parent[root(a)] = root(b)
    parent[root(b)] = root(c)
islands = {}
for triangle in triangles:
    islands.setdefault(root(triangle[0]), []).append(triangle)

material = gltf['materials'][case['material']]['pbrMetallicRoughness']
colour_image = gltf['images'][gltf['textures'][material['baseColorTexture']['index']]['source']]
colours = Image.open(io.BytesIO(view_bytes(colour_image['bufferView']))).convert('RGB')


def is_glass(island):
    used = {i for triangle in island for i in triangle}
    xs = [positions[i][0] for i in used]
    u = sum(uvs[i][0] for i in used) / len(used)
    v = sum(uvs[i][1] for i in used) / len(used)
    r, g, b = colours.getpixel((int(u % 1 * colours.width), int(v % 1 * colours.height)))
    return max(xs) - min(xs) > 15 and g > r and g > b and g < 80


matches = [root_index for root_index, island in islands.items() if is_glass(island)]
assert len(matches) == 1, f'vitre introuvable ou ambiguë : {len(matches)} îlots'
glass = islands.pop(matches[0])
used = sorted({i for triangle in glass for i in triangle})
renumber = {old: new for new, old in enumerate(used)}
xs = [positions[i][0] for i in used]
zs = [positions[i][2] for i in used]
# Dans le modèle, la façade regarde vers l'arrière : la droite du visiteur est du côté -x.
glass_uvs = [
    (
        (max(xs) - positions[i][0]) / (max(xs) - min(xs)),
        (positions[i][2] - min(zs)) / (max(zs) - min(zs)),
    )
    for i in used
]

# --- Réécriture du fichier ---
views, chunks, length = [], [], 0


def add_view(payload, **extra):
    global length
    views.append({'buffer': 0, 'byteOffset': length, 'byteLength': len(payload), **extra})
    payload += b'\0' * (-len(payload) % 4)
    chunks.append(payload)
    length += len(payload)
    return len(views) - 1


def add_accessor(rows, kind, component, target_id, **extra):
    layout = '<' + FORMATS[component] * COMPONENTS[kind]
    payload = b''.join(struct.pack(layout, *row) for row in rows)
    gltf['accessors'].append({
        'bufferView': add_view(payload, target=target_id),
        'componentType': component,
        'count': len(rows),
        'type': kind,
        **extra,
    })
    return len(gltf['accessors']) - 1


image_views = {image['bufferView'] for image in gltf['images']}
moved = {}
for index, view in enumerate(gltf['bufferViews']):
    if index not in image_views:
        extra = {k: view[k] for k in ('byteStride', 'target') if k in view}
        moved[index] = add_view(view_bytes(index), **extra)

normal_sources = {
    gltf['textures'][m['normalTexture']['index']]['source']
    for m in gltf['materials'] if 'normalTexture' in m
}
for index, image in enumerate(gltf['images']):
    picture = Image.open(io.BytesIO(view_bytes(image['bufferView']))).convert('RGB')
    output = io.BytesIO()
    picture.save(output, 'WEBP', quality=94 if index in normal_sources else 88, method=6)
    image.update(bufferView=add_view(output.getvalue()), mimeType='image/webp')
for texture in gltf['textures']:
    texture['extensions'] = {'EXT_texture_webp': {'source': texture.pop('source')}}
for key in ('extensionsUsed', 'extensionsRequired'):
    gltf[key] = sorted({*gltf.get(key, []), 'EXT_texture_webp'})

for accessor in gltf['accessors']:
    accessor['bufferView'] = moved[accessor['bufferView']]

case['indices'] = add_accessor(
    [(i,) for island in islands.values() for t in island for i in t], 'SCALAR', 5125, 34963)
corners = [positions[i] for i in used]
gltf['meshes'].append({
    'name': 'glass',
    'primitives': [{
        'attributes': {
            'POSITION': add_accessor(
                corners, 'VEC3', 5126, 34962,
                min=[min(c[k] for c in corners) for k in range(3)],
                max=[max(c[k] for c in corners) for k in range(3)]),
            'NORMAL': add_accessor([normals[i] for i in used], 'VEC3', 5126, 34962),
            'TEXCOORD_0': add_accessor(glass_uvs, 'VEC2', 5126, 34962),
        },
        'indices': add_accessor([(renumber[i],) for t in glass for i in t], 'SCALAR', 5125, 34963),
    }],
})
case_mesh = next(i for i, m in enumerate(gltf['meshes']) if m['primitives'][0] is case)
case_node = next(i for i, n in enumerate(gltf['nodes']) if n.get('mesh') == case_mesh)
gltf['nodes'].append({'name': 'glass', 'mesh': len(gltf['meshes']) - 1})
next(n for n in gltf['nodes'] if case_node in n.get('children', []))['children'].append(
    len(gltf['nodes']) - 1)

gltf['bufferViews'] = views
gltf['buffers'] = [{'byteLength': length}]
header = json.dumps(gltf, separators=(',', ':'), ensure_ascii=False).encode()
header += b' ' * (-len(header) % 4)
body = b''.join(chunks)
with open(target, 'wb') as file:
    file.write(struct.pack('<4sII', b'glTF', 2, 28 + len(header) + len(body)))
    file.write(struct.pack('<I4s', len(header), b'JSON') + header)
    file.write(struct.pack('<I4s', len(body), b'BIN\0') + body)
print(f'{target} : {len(data) // 1024} Ko -> {(28 + len(header) + len(body)) // 1024} Ko')
