export default function Flag({ code, width = 24, height = 16 }: { code: string; width?: number; height?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://flagcdn.com/w80/${code}.png`}
      alt=""
      width={width}
      height={height}
      style={{ display: "block", objectFit: "cover", width, height }}
    />
  )
}
