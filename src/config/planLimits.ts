export interface PlanLimits {
  membros: number;
  eventos: number;
  usuarios: number;
  ia_ocr: boolean;
  multi_igreja: boolean;
}

export const PLAN_LIMITS: Record<string, PlanLimits> = {
  trial: { membros: 50, eventos: 5, usuarios: 1, ia_ocr: false, multi_igreja: false },
  essencial: { membros: 50, eventos: 20, usuarios: 1, ia_ocr: false, multi_igreja: false },
  comunidade: { membros: Infinity, eventos: Infinity, usuarios: 5, ia_ocr: true, multi_igreja: false },
  federacao: { membros: Infinity, eventos: Infinity, usuarios: Infinity, ia_ocr: true, multi_igreja: true },
};
