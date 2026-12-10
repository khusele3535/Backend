export async function getUsers(req, res) {
  try {
    res.json([]);
  } catch (error) {
    res.status(500).json({
      message: "Серверийн алдаа",
    });
  }
}

export async function getUser(req, res) {
  try {
    res.status(404).json({
      message: "Хэрэглэгч олдсонгүй",
    });
  } catch (error) {
    res.status(500).json({
      message: "Серверийн алдаа",
    });
  }
}

export async function createUser(req, res) {
  const { name } = req.valid.body;

  try {
    res.status(201).json({
      id: Date.now(),
      name,
    });
  } catch (error) {
    res.status(500).json({
      message: "Алдаа гарлаа",
    });
  }
}