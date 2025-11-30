<template>
  <div>
    <div class="row g-0">
      <div class="col-4">
        <Perfil
          :seLogado="seLogado"
          :EstadoAtual="EstadoAtual"
          :NomePerfil="currentProfile.nome"
          :FotoPerfil="currentProfile.imagem"
          :Quantidade_Atividades="currentProfile.Quantidade_Atividades"
          :Quantidade_Calorias="currentProfile.Quantidade_Calorias"
          @navegar="onNavigate"
        />
      </div>

      <div class="col-8">
        <Main
          :seLogado="seLogado"
          :EstadoAtual="EstadoAtual"
          :user="user"
          @login-success="onLogin"
          @logout="onLogout"
          @activity-created="onCreateActivity"
        />
      </div>
    </div>
  </div>
</template>

<script>
import Perfil from "./components/Perfil.vue";
import Main from "./components/Main.vue";
import api from "./api.js";

export default {
  name: "App",
  components: {
    Perfil,
    Main,
  },
  data() {
    return {
      seLogado: false,
      EstadoAtual: "home",
      user: null, 
      profile: {}, 
    };
  },
  computed: {
    currentProfile() {
      return this.profile;
    },
  },
  methods: {
    async fetchProfileData() {
      try {
        if (this.seLogado && this.user) {
          const response = await api.get(`/api/stats/user/${this.user.id}`);
          this.profile = response.data;
        } else {
          const response = await api.get("/api/stats/company");
          this.profile = response.data;
        }
      } catch (error) {
        console.error("Erro ao buscar dados do perfil:", error);
        this.profile = {
          nome: "SAEPSaúde",
          imagem: "/saepsaude.png",
          Quantidade_Atividades: 0,
          Quantidade_Calorias: 0,
        };
      }
    },

    onLogin(userData) {
      this.seLogado = true;
      this.user = userData; 
      this.EstadoAtual = "home"; 
      this.fetchProfileData();
    },

    onLogout() {
      this.seLogado = false;
      this.user = null; 
      this.EstadoAtual = "home"; 
      this.fetchProfileData(); 
    },

    onNavigate(view) {
      if (view === "create") {

        this.EstadoAtual = this.EstadoAtual === "create" ? "home" : "create";
      } else {

        this.EstadoAtual = view;
      }
    },

    onCreateActivity() {
      this.fetchProfileData(); 
      this.EstadoAtual = "home"; 
    },
  },
  mounted() {

    this.fetchProfileData();
  },
};
</script>
<style>

.g-0 {
  margin-right: 0;
  margin-left: 0;
}
</style>

