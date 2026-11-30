const API_BASE_URL = 'http://localhost:8080/api/v1';

export interface ApiRequestOptions extends RequestInit {
  token?: string | null;
  idempotencyKey?: string;
}

export async function apiFetch<T>(endpoint: string, options: ApiRequestOptions = {}): Promise<T> {
  const { token, idempotencyKey, headers, ...rest } = options;
  const method = (rest.method || 'GET').toUpperCase();

  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (token) {
    finalHeaders['Authorization'] = `Bearer ${token}`;
  }

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    finalHeaders['Idempotency-Key'] = idempotencyKey || crypto.randomUUID();
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    method,
    headers: finalHeaders,
  });

  if (response.status === 401 && !endpoint.startsWith('/auth/')) {
    sessionStorage.clear();
    window.location.href = '/login';
    throw new Error('Votre session a expiré. Veuillez vous reconnecter.');
  }

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({ error: 'Erreur réseau ou serveur' }));
    throw new Error(errBody.error || `Erreur HTTP ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
