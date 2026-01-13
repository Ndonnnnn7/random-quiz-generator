export async function fetchQuestions({ amount = 10, type = "multiple" }) {
  const params = new URLSearchParams();
  params.set("amount", String(amount));
  if (type) params.set("type", type);

  const url = `https://opentdb.com/api.php?amount=10&`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Gagal fetch soal dari OpenTDB");

  const data = await res.json();
  if (data.response_code !== 0) {
    throw new Error("OpenTDB tidak mengembalikan soal (response_code != 0)");
  }

  return data.results; 
}
