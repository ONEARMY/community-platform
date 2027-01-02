export interface InputModifiers {
  capitalize?: boolean;
  trim?: boolean;
}

export const applyInputModifiers = (value: string, { capitalize, trim }: InputModifiers) => {
  const trimmed = trim ? value.trim() : value;

  return capitalize ? trimmed.charAt(0).toUpperCase() + trimmed.slice(1) : trimmed;
};
