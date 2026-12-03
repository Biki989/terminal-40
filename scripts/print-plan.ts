import { ZONES, BUILDING, levelBaseY } from "../src/data/plan";
console.log("building", BUILDING.length, BUILDING.depth, "L2 base", levelBaseY(2));
for (const z of ZONES.filter((z) => z.floor === 2)) console.log(z.id.padEnd(6), (z.code ?? "").padEnd(5), z.kind.padEnd(9), z.side.padEnd(7), `x ${z.x}-${(z.x + z.w).toFixed(0)} z ${z.z}-${(z.z + z.d).toFixed(0)} w ${z.w} d ${z.d}`);
