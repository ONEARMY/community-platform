const getCode = async (): Promise<string> => {
  const response = await fetch('/api/settings/ambassador');

  if (!response.ok) {
    throw new Error("Couldn't load your ambassador link");
  }

  const { code } = await response.json();

  return code;
};

export const ambassadorService = {
  getCode,
};
