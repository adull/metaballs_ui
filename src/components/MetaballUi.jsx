import React, { useState, useEffect, useRef } from 'react'
import { paper } from 'paper'
import { MetaballRig } from '../helper/MetaballRig'

const MetaballUi = () => {
  const parentRef = useRef(null);
  const canvasRef = useRef(null);
  const rigRef = useRef(null);
  const [display, setDisplay] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = parentRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;

    const scope = new paper.PaperScope();
    scope.setup(canvas);

    rigRef.current = new MetaballRig({
      paper: scope,
      radii: { center: 90, outer: 65 },
      ringScale: 0.22,
      link: { v: 0.55, handleLenRate: 2.6, maxDistance: 520 },
    });
    console.log(`rigref set`)

    const ro = new ResizeObserver(([entry]) => {
      console.log(entry)
      const { width, height } = entry.contentRect;
      setDisplay({ width, height });
      console.log({ width, height })
      scope.view.viewSize = new paper.Size(width, height);
      rigRef.current?.rebuild({ width, height });
    });

    ro.observe(el);

    return () => {
      // console.log(`do we  lear`)
      ro.disconnect();
      paper.project?.clear();
    };
  }, []);

  return (
    <div className="w-full h-full flex flex-col" ref={parentRef}>
      <canvas
        ref={canvasRef}
        id="paper"
        width={display.width}
        height={display.height}
        style={{ width: "100%", height: display.height, position: "relative" }}
      />
    </div>
  );
};

export default MetaballUi;