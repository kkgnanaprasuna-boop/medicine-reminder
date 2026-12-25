export async function api(path, method = 'GET', body) {
  const res = await fetch(import.meta.env.VITE_API_URL + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (res.status === 401 && !path.startsWith('/auth')) {
    localStorage.clear();
    window.location.assign('/login');
  }
  if (!res.ok) throw new Error(data.message);
  return data;
}
