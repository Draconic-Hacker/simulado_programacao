<template>
  <div class="box">
    <div class="row">
      <div class="col">
        <h4 class="style-tittle">{{ activity.tipo_atividade }}</h4>
      </div>
      <div class="col text-end">
        <h6>{{ formatData(activity.createdAt) }}</h6>
      </div>
    </div>

    <div class="row">
      <div class="col-2">
        <img
          :src="
            activity.usuario && activity.usuario.imagem
              ? activity.usuario.imagem
              : '/default-user.png'
          "
          alt="user"
          class="imagem-usuario"
        />
      </div>

      <div class="col-10">
        <h4>{{ activity.usuario.nome }}</h4>

        <div class="row">
          <div class="col">
            <h4>{{ (activity.distancia_percorrida / 1000).toFixed(1) }} km</h4>
            <h5>Distância</h5>
          </div>
          <div class="col">
            <h4>{{ (activity.duracao_atividade / 60).toFixed(1) }} h</h4>
            <h5>Duração (h)</h5>
          </div>
          <div class="col">
            <h4>{{ activity.quantidade_calorias }}</h4>
            <h5>Calorias</h5>
          </div>

          <div class="col-2 text-center">
            <img
              :src="isLiked ? '/CoracaoVermelho.svg' : '/coracao.svg'"
              alt="like"
              @click="toggleLike"
              class="icon-interaction"
            />
            <span class="curtidas-comentario">{{
              (activity._count && activity._count.Like) || activity.likes || 0
            }}</span>
          </div>

          <div class="col-2 text-center">
            <img
              src="/comentario.svg"
              alt="comment"
              @click="toggleCommentBox"
              class="icon-interaction"
            />
            <span class="curtidas-comentario">{{
              (activity._count && activity._count.Comment) ||
              activity.comments ||
              0
            }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showCommentBox" class="row mt-3">
      <div class="col">
        <form @submit.prevent="addComment" class="d-flex">
          <input
            v-model="commentText"
            type="text"
            class="form-control style-btn-comment"
            placeholder="Escrever comentário..."
          />
          <div v-if="commentError" class="text-danger mt-1">
            {{ commentError }}
          </div>
          <button type="submit" class="btn btn-send-style">
            <img src="/send.svg" alt="enviar" />
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>

import api from "../api.js";
export default {
  name: "Atividade",

  props: {
    activity: Object,
    userId: Number, 
  },

  data() {
    return {
      showCommentBox: false,

      isLiked: false, 
      commentText: "", 
      commentError: null, 
    };
  },

  methods: {
    toggleCommentBox() {

      if (!this.userId) {
        alert("Faça login para comentar!");
        return;
      }
      this.showCommentBox = !this.showCommentBox;
    },

    formatData(dateString) {

      if (!dateString) return "";
      const date = new Date(dateString);
      const HH = String(date.getHours()).padStart(2, "0");
      const MM = String(date.getMinutes()).padStart(2, "0");
      const DD = String(date.getDate()).padStart(2, "0");
      const MO = String(date.getMonth() + 1).padStart(2, "0");
      const AAAA = date.getFullYear();
      return `${HH}:${MM} - ${DD}/${MO}/${AAAA}`;
    },

    async toggleLike() {
      if (!this.userId) {
        alert("Faça login para curtir!");
        return;
      }
      try {
        const response = await api.post("/api/like", {
          activityId: this.activity.id,
          userId: this.userId,
        });

        this.isLiked = response.data.liked;

        this.$emit("like-toggled");
      } catch (error) {
        console.error("Erro ao curtir:", error);
      }
    },

    async addComment() {
      this.commentError = null;
      if (this.commentText.length <= 2) {
        this.commentError = "não é possível enviar um comentário vazio";
        return;
      }
      try {

        await api.post("/api/comment", {
          activityId: this.activity.id,
          userId: this.userId,
          texto: this.commentText,
        });

        this.commentText = "";
        this.showCommentBox = false; 

        this.$emit("comment-added");
      } catch (error) {
        this.commentError = error.response?.data?.message || "Erro ao comentar";
      }
    },

    async checkLikeStatus() {
      if (!this.userId || !this.activity?.id) {
        this.isLiked = false;
        return;
      }
      try {
        const response = await api.get("/api/like/status", {
          params: {
            activityId: this.activity.id,
            userId: this.userId,
          },
        });
        this.isLiked = response.data.liked;
      } catch (error) {
        console.error("Erro ao verificar status do like:", error);
        this.isLiked = false;
      }
    },
  },
  mounted() {

    this.checkLikeStatus();
  },

  watch: {

    userId() {
      this.checkLikeStatus();
    },
  },
};
</script>

<style>
.box {
  border: 1px solid #ccc;
  margin-top: 15px;
  padding: 15px;
  border-radius: 8px;
}
.imagem-usuario {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  object-fit: cover;
}
.style-tittle {
  font-weight: bolder;
}
.curtidas-comentario {
  font-size: 1.1rem;
  margin-left: 5px;
}
.icon-interaction {
  cursor: pointer;
}

.d-flex .form-control {
  border-right: none;
}
.d-flex .btn {
  background: none;
  border: 1px solid #ced4da;
  border-left: none;
}
.d-flex .btn img {
  width: 20px;
  height: 20px;
}
.style-btn-comment {
  border: solid 14px #333333 !important;
}
.btn-send-style {
  margin: 6px !important;
  padding: 20px !important;
  background-color: #333333 !important;
}
</style>
