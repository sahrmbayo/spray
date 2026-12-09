export type ActionState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
};

export const initialActionState: ActionState = {};
