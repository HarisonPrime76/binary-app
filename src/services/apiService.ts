// Type générique pour personnaliser la réponse selon les besoins
interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
}

export const postData = async <TData, TResponse>(
  endpoint: string,
  payload: TData
): Promise<TResponse> => {
  const response = await fetch(`http://localhost:8080${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Si vous utilisez des tokens d'authentification plus tard :
      // "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok) {
    // Si le backend Go renvoie une erreur JSON ex: {"message": "Email déjà utilisé"}
    throw new Error(result.message || "Une erreur est survenue lors de la requête.");
  }

  return result as TResponse;
};