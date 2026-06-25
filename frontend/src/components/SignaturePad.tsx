"use client";

import {
  useRef,
  useEffect,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import Button from "./ui/Button";

export interface SignaturePadHandle {
  isEmpty: () => boolean;
  toDataURL: () => string;
  clear: () => void;
}

interface SignaturePadProps {
  width?: number;
  height?: number;
  onChange?: (isEmpty: boolean) => void;
}

/**
 * A canvas-based signature pad. Works with mouse, touch (finger), and
 * stylus input. Renders the brand's navy ink on a soft cream surface.
 */
const SignaturePad = forwardRef<SignaturePadHandle, SignaturePadProps>(
  ({ width = 500, height = 180, onChange }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const drawing = useRef(false);
    const hasDrawn = useRef(false);
    const lastPoint = useRef<{ x: number; y: number } | null>(null);
    const [empty, setEmpty] = useState(true);

    function getCanvasContext() {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      return canvas.getContext("2d");
    }

    function setupCanvas() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(ratio, ratio);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#232a3d";
      }
    }

    useEffect(() => {
      setupCanvas();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function getPoint(e: React.MouseEvent | React.TouchEvent) {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      if ("touches" in e) {
        const touch = e.touches[0];
        return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
      }
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function start(e: React.MouseEvent | React.TouchEvent) {
      e.preventDefault();
      drawing.current = true;
      lastPoint.current = getPoint(e);
    }

    function move(e: React.MouseEvent | React.TouchEvent) {
      if (!drawing.current) return;
      e.preventDefault();
      const ctx = getCanvasContext();
      const point = getPoint(e);
      if (ctx && lastPoint.current) {
        ctx.beginPath();
        ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();
      }
      lastPoint.current = point;
      if (!hasDrawn.current) {
        hasDrawn.current = true;
        setEmpty(false);
        onChange?.(false);
      }
    }

    function end() {
      drawing.current = false;
      lastPoint.current = null;
    }

    function clear() {
      const canvas = canvasRef.current;
      const ctx = getCanvasContext();
      if (canvas && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      hasDrawn.current = false;
      setEmpty(true);
      onChange?.(true);
    }

    useImperativeHandle(ref, () => ({
      isEmpty: () => !hasDrawn.current,
      toDataURL: () => canvasRef.current?.toDataURL("image/png") || "",
      clear,
    }));

    return (
      <div className="flex flex-col gap-2">
        <div className="relative overflow-hidden rounded-xl border-2 border-dashed border-(--color-navy-100) bg-(--color-navy-50)">
          <canvas
            ref={canvasRef}
            className="signature-pad block w-full touch-none"
            onMouseDown={start}
            onMouseMove={move}
            onMouseUp={end}
            onMouseLeave={end}
            onTouchStart={start}
            onTouchMove={move}
            onTouchEnd={end}
            role="img"
            aria-label="Signature pad — draw your signature here"
          />
          {empty && (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-(--color-navy-500)">
              Sign here with your mouse or finger
            </span>
          )}
        </div>
        <div className="flex justify-end">
          <Button type="button" variant="ghost" size="sm" onClick={clear}>
            Clear signature
          </Button>
        </div>
      </div>
    );
  }
);
SignaturePad.displayName = "SignaturePad";

export default SignaturePad;
