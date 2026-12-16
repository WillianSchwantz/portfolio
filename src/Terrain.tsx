import { useEffect, useRef } from "react";
export default function Terrain({ light }: { light: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!;
    let seed = 817;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 840, 580);
    const ink = light ? "#f6f8fa" : "#090d15";
    const g = ctx.createRadialGradient(460, 277, 25, 460, 277, 345);
    g.addColorStop(0, light ? "#c6eaef" : "#113655");
    g.addColorStop(1, ink);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 840, 580);
    for (let i = 0; i < 380; i++) {
      ctx.fillStyle = light ? "#3078a988" : "#8cd6ff88";
      ctx.globalAlpha = rand();
      ctx.fillRect(rand() * 840, rand() * 550, 1.5, 1.5);
    }
    ctx.globalAlpha = 1;
    function point(i: number, j: number) {
      const u = i / 120,
        v = j / 76;
      const x = 95 + u * 835 - v * 195;
      const hill = (a: number, b: number, w: number, h: number) =>
        Math.exp(-(((u - a) / w) ** 2 + ((v - b) / h) ** 2));
      const z =
        219 * hill(0.52, 0.39, 0.166, 0.206) +
        98 * hill(0.28, 0.56, 0.13, 0.19) +
        125 * hill(0.79, 0.52, 0.143, 0.18) +
        66 * hill(0.65, 0.76, 0.11, 0.145) +
        12 * Math.sin(20 * u + 9 * v) +
        5 * Math.cos(37 * u - 13 * v);
      return [x, 251 + v * 290 - u * 80 - z, z];
    }
    const markers: number[][] = [];
    for (let j = 0; j <= 76; j++) {
      const pts = Array.from({ length: 121 }, (_, i) => point(i, j));
      ctx.beginPath();
      pts.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(900, 650);
      ctx.lineTo(-100, 650);
      ctx.closePath();
      ctx.fillStyle = ink;
      ctx.fill();
      const line = ctx.createLinearGradient(0, 70, 0, 540);
      for (const [k, color] of (light
        ? [
            [0, "#007a85"],
            [0.48, "#197cc0"],
            [1, "#b4caef"],
          ]
        : [
            [0, "#96ffe0"],
            [0.22, "#43ddd8"],
            [0.47, "#4e91fc"],
            [0.7, "#6553e8"],
            [1, "#17233e"],
          ]) as [number, string][])
        line.addColorStop(k, color);
      ctx.strokeStyle = line;
      ctx.lineWidth = 0.85;
      ctx.globalAlpha = 0.89;
      ctx.beginPath();
      pts.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.stroke();
      pts.forEach(([x, y], i) => {
        if (j > 0) {
          ctx.globalAlpha = 0.31;
          ctx.beginPath();
          ctx.moveTo(x, y);
          const [a, b] = point(i, j - 1);
          ctx.lineTo(a, b);
          ctx.stroke();
        }
        if (rand() > 0.92) {
          ctx.globalAlpha = 0.88;
          ctx.fillStyle = line;
          ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
        }
        if (
          (j === 30 && i === 62) ||
          (j === 42 && i === 34) ||
          (j === 41 && i === 95)
        )
          markers.push([x, y]);
      });
      ctx.globalAlpha = 1;
    }
    for (const [x, y] of markers) {
      ctx.strokeStyle = light ? "#087d7c" : "#8ff7e1";
      ctx.fillStyle = ctx.strokeStyle;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(x, y - 10);
      ctx.lineTo(x, y - 43);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillRect(x - 2, y - 46, 4, 4);
    }
  }, [light]);
  return <canvas aria-hidden="true" width="1680" height="1160" ref={ref} />;
}
