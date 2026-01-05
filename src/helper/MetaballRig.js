import { trianglePoints, makeCircle, metaballGeometry, buildMetaballPath } from './index'

class MetaballRig {
    constructor({
      paper,
      fillColor = "black",
      radii = { center: 90, outer: 65 },
      ringScale = 0.22,
      link = { v: 0.5, handleLenRate: 5.4, maxDistance: 300 },
    }) {
      this.paper = paper;
      this.fillColor = fillColor;
      this.radii = radii;
      this.ringScale = ringScale;
      this.link = link;
  
      this.group = new paper.Group({ name: "metaballs" });
      this.circles = [];
      this.connections = [];
      // console.log(`ok..`)
    }
  
    reset() {
      console.log(`is it reset`)
      this.group.removeChildren();
      this.circles = [];
      this.connections = [];
    }
  
    generateConnections() {
      // Remove existing connections
      this.connections.forEach(conn => conn.remove());
      this.connections = [];
      
      const { paper } = this;
      const circles = this.circles;
      
      const centerCircle = circles.find(c => c?.name === "center");
      if (!centerCircle) return; // or throw

      for (const c of circles) {
        if (c === centerCircle) continue;

        const geom = metaballGeometry({
          paper,
          a: centerCircle,
          b: c,
          ...this.link,
        });

        if (geom) {
          const path = buildMetaballPath({
            paper,
            geom,
            fillColor: this.fillColor,
          });
          this.group.addChild(path);
          this.connections.push(path);
        }
      }
    }
  
    rebuild({ width, height }) {
      console.log(`rebuild `)
      const { paper } = this;
      this.reset();
  
      const centerPt = new paper.Point(width / 2, height / 2);
      const ring = Math.min(width, height) * this.ringScale;
  
      const centerCircle = makeCircle({
        paper,
        center: centerPt,
        radius: this.radii.center,
        fillColor: this.fillColor,
        draggable: false
      });
  
      const outerCenters = trianglePoints({
        paper,
        center: centerPt,
        radius: ring,
      });
  
      const outers = outerCenters.map((pt) =>
        makeCircle({
          paper,
          center: pt,
          radius: this.radii.outer,
          fillColor: this.fillColor,
        })
      );
  
      this.circles = [centerCircle, ...outers];
      this.group.addChild(centerCircle);
      this.group.addChildren(outers);
  
      // Set up drag handlers to regenerate connections
      this.circles.forEach(circle => {
        const originalOnMouseDrag = circle.onMouseDrag;
        circle.onMouseDrag = (e) => {
          if (originalOnMouseDrag) originalOnMouseDrag(e);
          this.generateConnections();
        };
      });
  
      this.generateConnections();
    }
  }
  
  export { MetaballRig }