// 길이 지평선 너머로 둥글게 넘어가고 좌우로 휘어 보이게 해요. 놀이 계산은 곧은 길 그대로예요.
// 카메라에 실어 보내서(쓰지 않는 칸 두 개) 다른 장면과 그림자에는 아무 영향이 없어요
import { T } from '../../../../hub/3d/toy.js';
const C = T.ShaderChunk; if (!C.project_vertex.includes('bd=')) C.project_vertex = C.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;', 'mat4 PM=projectionMatrix;vec2 bd=vec2(PM[0][3],PM[1][3])*1e4;PM[0][3]=0.;PM[1][3]=0.;mvPosition.xy+=bd*mvPosition.z*mvPosition.z;gl_Position=PM*mvPosition;');
export const bend = (cam, x, y) => { cam.updateProjectionMatrix(); cam.projectionMatrix.elements[3] = x * 1e-4; cam.projectionMatrix.elements[7] = y * 1e-4; cam.userData.bend = [x, y]; };
/** 휘어진 화면에서 점이 보이는 자리(0~1) */
export const seen = (cam, v) => { v.applyMatrix4(cam.matrixWorldInverse); const [x, y] = cam.userData.bend, z2 = v.z * v.z, e = cam.projectionMatrix.elements; return [0.5 + (v.x + x * z2) * e[0] / -v.z / 2, 0.5 - (v.y + y * z2) * e[5] / -v.z / 2]; };
