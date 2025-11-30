const express = require("express");
const cors = require("cors");
require("dotenv").config();
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/login", async (req, res) => {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ message: "email ou senha obrigatório" });
    }
    const sql = "SELECT * FROM usuario WHERE email = ?";
    const [rows] = await db.query(sql, [email]);
    const user = rows[0];
    if (!user || String(user.senha) !== String(senha)) {
      return res.status(401).json({ message: "email ou senha incorreta" });
    }
    res.json(user);
  } catch (error) {
    console.error("Erro no /api/login:", error);
    res.status(500).json({ message: "Erro interno no servidor." });
  }
});

app.get("/api/stats/company", async (req, res) => {
  try {
    const [countRows] = await db.query(
      "SELECT COUNT(*) as total FROM atividade"
    );
    const [sumRows] = await db.query(
      "SELECT SUM(quantidade_calorias) as total FROM atividade"
    );
    res.json({
      nome: "SAEPSaúde",
      imagem: "/saepsaude.png",

      Quantidade_Atividades: Number(countRows[0].total) || 0,
      Quantidade_Calorias: Number(sumRows[0].total) || 0,
    });
  } catch (error) {
    console.error("Erro no /api/stats/company:", error);
    res.status(500).json({ message: "Erro ao buscar stats da empresa." });
  }
});


app.get("/api/stats/user/:id", async (req, res) => {
  try {
    const userId = Number.parseInt(req.params.id);
    const [userRows] = await db.query("SELECT * FROM usuario WHERE id = ?", [
      userId,
    ]);
    const user = userRows[0];
    if (!user) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }
    const [countRows] = await db.query(
      "SELECT COUNT(*) as total FROM atividade WHERE usuario_id = ?",
      [userId]
    );
    const [sumRows] = await db.query(
      "SELECT SUM(quantidade_calorias) as total FROM atividade WHERE usuario_id = ?",
      [userId]
    );
    res.json({
      nome: user.nome,
      imagem: user.imagem,

      Quantidade_Atividades: Number(countRows[0].total) || 0,
      Quantidade_Calorias: Number(sumRows[0].total) || 0,
    });
  } catch (error) {
    console.error("Erro no /api/stats/user:", error);
    res.status(500).json({ message: "Erro ao buscar stats do usuário." });
  }
});

app.get("/api/activities", async (req, res) => {
  try {
    const { page = 1, tipo, userId } = req.query;
    const limit = 3;
    const offset = (page - 1) * limit;
    let whereClauses = [];
    let params = [];

    if (tipo) {
      whereClauses.push("a.tipo_atividade = ?");
      params.push(tipo);
    }
    if (userId) {
      whereClauses.push("a.usuario_id = ?");
      params.push(Number.parseInt(userId));
    }
    const whereSql =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

    const sql = `
      SELECT 
        a.*, 
        u.nome, 
        u.imagem,
        (SELECT COUNT(*) FROM \`Like\` l WHERE l.activityId = a.id) as likeCount,
        (SELECT COUNT(*) FROM \`Comment\` c WHERE c.activityId = a.id) as commentCount
      FROM 
        atividade a
      JOIN 
        usuario u ON a.usuario_id = u.id
      ${whereSql}
      ORDER BY 
        a.createdAt DESC
      LIMIT ?
      OFFSET ?
    `;

    const [activities] = await db.query(sql, [...params, limit, offset]);
    const [totalRows] = await db.query(
      `SELECT COUNT(*) as total FROM atividade a ${whereSql}`,
      params
    );
    const totalActivities = totalRows[0].total;

    const formattedActivities = activities.map((act) => ({
      ...act,
      usuario: { nome: act.nome, imagem: act.imagem },
      _count: { Like: act.likeCount, Comment: act.commentCount },
    }));

    res.json({
      activities: formattedActivities,
      totalPages: Math.ceil(totalActivities / limit),
    });
  } catch (error) {
    console.error("Erro no /api/activities:", error);
    res.status(500).json({ message: "Erro ao buscar atividades." });
  }
});

app.post("/api/activities", async (req, res) => {
  try {
    const {
      tipo_atividade,
      distancia_percorrida,
      duracao_atividade,
      quantidade_calorias,
      usuario_id,
    } = req.body;

    if (
      !tipo_atividade ||
      !distancia_percorrida ||
      !duracao_atividade ||
      !quantidade_calorias ||
      !usuario_id
    ) {
      return res
        .status(400)
        .json({
          message:
            "Todos os campos da atividade e o ID do usuário são obrigatórios.",
        });
    }

    const [result] = await db.query(
      "INSERT INTO atividade (tipo_atividade, distancia_percorrida, duracao_atividade, quantidade_calorias, usuario_id, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, NOW(), NOW())",
      [
        tipo_atividade,
        distancia_percorrida,
        duracao_atividade,
        quantidade_calorias,
        usuario_id,
      ]
    );

    const newActivityId = result.insertId;

    const [newActivityRows] = await db.query(
      `SELECT
          a.id,
          a.tipo_atividade,
          a.distancia_percorrida,
          a.duracao_atividade,
          a.quantidade_calorias,
          a.createdAt,
          u.id as usuario_id,
          u.nome as usuario_nome,
          u.imagem as usuario_imagem,
          (SELECT COUNT(*) FROM \`Like\` WHERE activityId = a.id) as likes,
          (SELECT COUNT(*) FROM \`Comment\` WHERE activityId = a.id) as comments
        FROM atividade a
        JOIN usuario u ON a.usuario_id = u.id
        WHERE a.id = ?`,
      [newActivityId]
    );
    
    const newActivity = newActivityRows[0];
    if (!newActivity) {
      return res
        .status(500)
        .json({ message: "Atividade criada, mas falha ao buscar detalhes." });
    }

    const formattedActivity = {
      id: newActivity.id,
      tipo_atividade: newActivity.tipo_atividade,
      distancia_percorrida: newActivity.distancia_percorrida,
      duracao_atividade: newActivity.duracao_atividade,
      quantidade_calorias: newActivity.quantidade_calorias,
      createdAt: newActivity.createdAt,
      usuario_id: newActivity.usuario_id,
      usuario: {
        id: newActivity.usuario_id,
        nome: newActivity.usuario_nome,
        imagem: newActivity.usuario_imagem,
      },
      likes: newActivity.likes || 0,
      comments: newActivity.comments || 0,
      _count: {
        Like: newActivity.likes || 0,
        Comment: newActivity.comments || 0,
      },
    };

    res.status(201).json(formattedActivity);
  } catch (error) {
    console.error("Erro ao criar atividade:", error);
    res
      .status(500)
      .json({ message: "Erro interno do servidor ao criar atividade." });
  }
});

app.post("/api/like", async (req, res) => {
  try {
    const { activityId, userId } = req.body;
    const [existingLike] = await db.query(
      "SELECT * FROM `Like` WHERE activityId = ? AND userId = ?",
      [activityId, userId]
    );
    if (existingLike.length > 0) {
      await db.query("DELETE FROM `Like` WHERE id = ?", [existingLike[0].id]);
      res.json({ liked: false });
    } else {
      await db.query("INSERT INTO `Like` (activityId, userId) VALUES (?, ?)", [
        activityId,
        userId,
      ]);
      res.json({ liked: true });
    }
  } catch (error) {
    console.error("Erro no /api/like:", error);
    res.status(500).json({ message: "Erro ao processar like." });
  }
});

app.get("/api/like/status", async (req, res) => {
  try {
    const { activityId, userId } = req.query;
    if (!userId) return res.json({ liked: false });
    const [existingLike] = await db.query(
      "SELECT * FROM `Like` WHERE activityId = ? AND userId = ?",
      [activityId, userId]
    );
    res.json({ liked: existingLike.length > 0 });
  } catch (error) {
    console.error("Erro no /api/like/status:", error);
    res.status(500).json({ message: "Erro ao checar status do like." });
  }
});

app.post("/api/comment", async (req, res) => {
  try {
    const { activityId, userId, texto } = req.body;
    if (!texto || texto.length <= 2) {
      return res
        .status(400)
        .json({ message: "não é possível enviar um comentário vazio" });
    }
    const [result] = await db.query(
      "INSERT INTO `Comment` (activityId, userId, texto, data) VALUES (?, ?, ?, NOW())",
      [activityId, userId, texto]
    );
    res.status(201).json({ id: result.insertId, texto: texto });
  } catch (error) {
    console.error("Erro no /api/comment:", error);
    res.status(500).json({ message: "Erro ao adicionar comentário." });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`--- CÉREBRO (API) ---`);
  console.log(`O garçom (versão mysql2) está ouvindo na porta ${PORT}`);
  console.log(`Pronto para receber pedidos do "Rosto" (Frontend)!`);
});
