/** Volumes provisoires : ils fixent le cadrage avant la modélisation (étape 3). */
export function Scene() {
  return (
    <>
      <ambientLight intensity={1.6} />
      <pointLight
        position={[-2, 1.4, 1]}
        color="#ffd0a0"
        intensity={14}
        castShadow
      />

      {/* Mur bleu canard */}
      <mesh position={[0, 0, -1.6]} receiveShadow>
        <planeGeometry args={[16, 10]} />
        <meshStandardMaterial color="#12788a" />
      </mesh>

      {/* Dessus de la table, à y = -1 */}
      <mesh position={[0, -1.05, 1.7]} receiveShadow>
        <boxGeometry args={[16, 0.1, 6.6]} />
        <meshStandardMaterial color="#7a4a2b" />
      </mesh>

      {/* Boîtier de l'ordinateur */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[1.6, 2, 1.5]} />
        <meshStandardMaterial color="#d9cfb8" />
      </mesh>

      {/* Écran */}
      <mesh position={[0, 0.25, 0.76]}>
        <planeGeometry args={[1.2, 0.9]} />
        <meshBasicMaterial color="#10181a" />
      </mesh>
    </>
  )
}
