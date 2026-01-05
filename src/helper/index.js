const radPoint = (paper, angle, length) =>
  new paper.Point(Math.cos(angle), Math.sin(angle)).multiply(length);

const trianglePoints = ({ paper, center, radius, startAngle = -Math.PI / 2 }) =>
  [0, 1, 2].map((i) => {
    const a = startAngle + i * (2 * Math.PI / 3);
    return center.add(radPoint(paper, a, radius));
  });

  const makeCircle = ({ paper, center, radius, fillColor, draggable = true }) => {
    const circle = new paper.Path.Circle({
      center,
      radius,
      fillColor,
      name: 'center'
      // fullySelected: true
    });
  
    if (!draggable) return circle;
  
    let dragOffset = null;
  
    circle.onMouseDown = (e) => {
      // offset keeps grab point stable
      dragOffset = circle.position.subtract(e.point);
      circle.bringToFront();
    };
  
    circle.onMouseDrag = (e) => {
      if (!dragOffset) return;
      circle.position = e.point.add(dragOffset);
    };
  
    circle.onMouseUp = () => {
      dragOffset = null;
    };
  
    return circle;
  };

// Ported from original Metaball script by SATO Hiroyuki
// http://park12.wakwak.com/~shp/lc/et/en_aics_script.html
const metaballGeometry = ({
    paper,
    a,
    b,
    v,
    handleLenRate,
    maxDistance,
  }) => {
    const center1 = a.position;
    const center2 = b.position;
    const radius1 = a.bounds.width / 2;
    const radius2 = b.bounds.width / 2;
    const pi2 = Math.PI / 2;
  
    const d = center1.getDistance(center2);
    let u1, u2;
  
    if (radius1 == 0 || radius2 == 0) return null;
    if (d > maxDistance || d <= Math.abs(radius1 - radius2)) return null;
  
    if (d < radius1 + radius2) {
      // case circles are overlapping
      u1 = Math.acos((radius1 * radius1 + d * d - radius2 * radius2) /
        (2 * radius1 * d));
      u2 = Math.acos((radius2 * radius2 + d * d - radius1 * radius1) /
        (2 * radius2 * d));
    } else {
      u1 = 0;
      u2 = 0;
    }
  
    const angle1 = (center2.subtract(center1)).getAngleInRadians();
    
    // const angle1 = center2 - center1
    console.log({ center1, center2, angle1  })
    const angle2 = Math.acos((radius1 - radius2) / d);
    const angle1a = angle1 + u1 + (angle2 - u1) * v;
    const angle1b = angle1 - u1 - (angle2 - u1) * v;
    const angle2a = angle1 + Math.PI - u2 - (Math.PI - u2 - angle2) * v;
    const angle2b = angle1 - Math.PI + u2 + (Math.PI - u2 - angle2) * v;
  
    const p1a = center1.add(radPoint(paper, angle1a, radius1));
    const p1b = center1.add(radPoint(paper, angle1b, radius1));
    const p2a = center2.add(radPoint(paper, angle2a, radius2));
    const p2b = center2.add(radPoint(paper, angle2b, radius2));
  
    // define handle length by the distance between
    // both ends of the curve to draw
    const totalRadius = (radius1 + radius2);
    let d2 = Math.min(v * handleLenRate, p1a.getDistance(p2a) / totalRadius);
    // case circles are overlapping:
    d2 *= Math.min(1, d * 2 / (radius1 + radius2));
  
    const handleRadius1 = radius1 * d2;
    const handleRadius2 = radius2 * d2;
  
    return {
      anchors: { p1: p1a, p2: p2a, p3: p2b, p4: p1b },
      handles: {
        h1: radPoint(paper, angle1a - pi2, handleRadius1),
        h2: radPoint(paper, angle2a + pi2, handleRadius2),
        h3: radPoint(paper, angle2b - pi2, handleRadius2),
        h4: radPoint(paper, angle1b + pi2, handleRadius1),
      },
    };
  };
  

  const buildMetaballPath = ({ paper, geom, fillColor }) => {
    const path = new paper.Path({
      // fullySelected: true, 
      closed: true,
      fillColor,
      segments: [
        { point: geom.anchors.p1, handleOut: geom.handles.h1 },
        { point: geom.anchors.p2, handleIn: geom.handles.h2 },
        { point: geom.anchors.p3, handleOut: geom.handles.h3 },
        { point: geom.anchors.p4, handleIn: geom.handles.h4 },
      ],
    });
    return path;
  }


export { trianglePoints, makeCircle, metaballGeometry, buildMetaballPath }