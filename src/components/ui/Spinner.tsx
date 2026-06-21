export function Spinner({ size = 36 }: { size?: number }) {
  return (
    <span
      className="spinner"
      style={{ width: size, height: size, borderWidth: size / 9 }}
    />
  )
}
