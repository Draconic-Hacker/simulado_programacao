<template>
  <div class="container-fluid p-4">
    <div class="d-flex justify-content-end">
      <button
        v-if="!seLogado"
        id="btn-login"
        data-bs-toggle="modal"
        data-bs-target="#modalLogin"
      >
        Login
      </button>
      <button v-else @click="$emit('logout')" id="btn-logout">Logout</button>
    </div>

    <div class="row filter-bar my-4">
      <div
        class="col text-center filter"
        :class="{ 'filter-active': currentFilter === 'Corrida' }"
        @click="applyFilter('Corrida')"
      >
        Corrida
      </div>
      <div
        class="col text-center filter"
        :class="{ 'filter-active': currentFilter === 'Caminhada' }"
        @click="applyFilter('Caminhada')"
      >
        Caminhada
      </div>
      <div
        class="col text-center filter"
        :class="{ 'filter-active': currentFilter === 'Trilha' }"
        @click="applyFilter('Trilha')"
      >
        Trilha
      </div>
    </div>

    <div v-if="EstadoAtual === 'create'">
      <h2 class="text-center">Crie sua atividade</h2>
      <form @submit.prevent="handleCreateActivity" class="card p-3">
        <div class="mb-3">
          <label for="tipo" class="form-label">Tipo da atividade</label>
          <select
            v-model="newActivityForm.tipo_atividade"
            id="tipo"
            class="form-select"
          >
            <option disabled value="">Ex: Caminhada</option>
            <option value="Caminhada">Caminhada</option>
            <option value="Corrida">Corrida</option>
            <option value="Trilha">Trilha</option>
          </select>
          <small
            v-if="formError && !newActivityForm.tipo_atividade"
            class="text-danger"
          >
            Campo obrigatório
          </small>
        </div>
        <div class="mb-3">
          <label for="distancia" class="form-label"
            >Distância percorrida (em metros)</label
          >
          <input
            v-model.number="newActivityForm.distancia_percorrida"
            type="number"
            class="form-control"
            id="distancia"
            placeholder="Ex: 1000"
          />
          <small
            v-if="formError && !newActivityForm.distancia_percorrida"
            class="text-danger"
          >
            Campo obrigatório
          </small>
        </div>
        <div class="mb-3">
          <label for="duracao" class="form-label"
            >Duração da atividade (em minutos)</label
          >
          <input
            v-model.number="newActivityForm.duracao_atividade"
            type="number"
            class="form-control"
            id="duracao"
            placeholder="Ex: 120 min"
          />
          <small
            v-if="formError && !newActivityForm.duracao_atividade"
            class="text-danger"
          >
            Campo obrigatório
          </small>
        </div>
        <div class="mb-3">
          <label for="calorias" class="form-label"
            >Quantidade de Calorias</label
          >
          <input
            v-model.number="newActivityForm.quantidade_calorias"
            type="number"
            class="form-control"
            id="calorias"
            placeholder="Ex: 300"
          />
          <small
            v-if="formError && !newActivityForm.quantidade_calorias"
            class="text-danger"
          >
            Campo obrigatório
          </small>
        </div>
        <button type="submit" class="btn btn-criar-atividade">
          Criar Atividade
        </button>
      </form>

      <h2 class="text-center mt-5">Suas Atividades</h2>
      <Atividade
        v-for="activity in myActivities"
        :key="activity.id"
        :activity="activity"
        :userId="user ? user.id : null"
        @like-toggled="fetchActivities"
        @comment-added="fetchActivities"
      />
    </div>

    <div v-else>
      <Atividade
        v-for="activity in activities"
        :key="activity.id"
        :activity="activity"
        :userId="user ? user.id : null"
        @like-toggled="fetchActivities"
        @comment-added="fetchActivities"
      />

      <nav
        v-if="totalPages > 1 && EstadoAtual === 'home'"
        class="mt-4"
        aria-label="Paginação"
      >
        <ul class="pagination justify-content-center">
          <li class="page-item" :class="{ disabled: currentPage === 1 }">
            <a
              class="page-link"
              href="#"
              @click.prevent="onPageChange(currentPage - 1)"
              >Anterior</a
            >
          </li>

          <li
            v-for="page in totalPages"
            :key="page"
            class="page-item"
            :class="{ 'pag-active': page === currentPage }"
          >
            <a class="page-link" href="#" @click.prevent="onPageChange(page)">
              {{ page }}
            </a>
          </li>

          <li
            class="page-item"
            :class="{ disabled: currentPage === totalPages }"
          >
            <a
              class="page-link"
              href="#"
              @click.prevent="onPageChange(currentPage + 1)"
              >Próximo</a
            >
          </li>
        </ul>
      </nav>
    </div>

    <div class="modal fade" id="modalLogin" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title text-center w-100">Login</h3>
            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
            ></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleLogin">
              <div class="mb-3">
                <label for="input-email" class="col-form-label">Email</label>
                <input
                  v-model="loginForm.email"
                  type="email"
                  class="form-control"
                  id="input-email"
                />
                <small
                  v-if="loginError && !loginForm.email"
                  class="text-danger"
                >
                  email ou senha obrigatório
                </small>
              </div>
              <div class="mb-3">
                <label for="input-senha" class="col-form-label">Senha</label>
                <input
                  v-model="loginForm.senha"
                  type="password"
                  class="form-control"
                  id="input-senha"
                />
                <small
                  v-if="loginError && !loginForm.senha"
                  class="text-danger"
                >
                  email ou senha obrigatório
                </small>
              </div>
              <div v-if="loginError === 'incorreto'" class="alert alert-danger">
                email ou senha incorreta
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button
              @click="handleLogin($event)"
              type="button"
              class="btn btn-login-modal"
            >
              Login
            </button>
            <button
              type="button"
              class="btn btn-cancelar"
              data-bs-dismiss="modal"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Atividade from "./Atividade.vue";
import { Modal } from "bootstrap";
import api from "../api.js";

export default {
  name: "Main",
  components: {
    Atividade,
  },
  props: {
    seLogado: Boolean,
    EstadoAtual: String,
    user: Object,
  },
  data() {
    return {
      activities: [],
      myActivities: [],

      currentPage: 1,
      totalPages: 1,

      currentFilter: null,

      loginForm: { email: "", senha: "" },
      loginError: null,
      newActivityForm: {
        tipo_atividade: "",
        distancia_percorrida: null,
        duracao_atividade: null,
        quantidade_calorias: null,
      },
      formError: false,
      loginModalInstance: null,
      loginModalElement: null,
    };
  },

  methods: {
    applyFilter(tipo) {
      if (this.currentFilter === tipo) {
        this.currentFilter = null;
      } else {
        this.currentFilter = tipo;
      }

      this.currentPage = 1;

      if (this.EstadoAtual === "home") {
        this.fetchActivities();
      }
    },

    async fetchActivities() {
      try {
        const params = { page: this.currentPage };

        if (this.currentFilter) {
          params.tipo = this.currentFilter;
        }

        const response = await api.get("/api/activities", { params: params });

        this.activities = response.data.activities;
        this.totalPages = response.data.totalPages;
      } catch (error) {
        console.error("Erro ao buscar atividades:", error);
        this.activities = [];
      }
    },
    async fetchMyActivities() {
      if (!this.user) return; 
      try {
        const params = { userId: this.user.id };
        const response = await api.get("/api/activities", { params });
        this.myActivities = response.data.activities;
      } catch (error) {
        console.error("Erro ao buscar minhas atividades:", error);
      }
    },

    async handleLogin(event) {
      if (!this.loginForm.email || !this.loginForm.senha) {
        this.loginError = "obrigatorio";
        return;
      }

      try {
        if (event && event.target) {
          event.target.blur();
        }

        const response = await api.post("/api/login", this.loginForm);

        const loggedInUser = response.data;

        this.loginModalInstance.hide();

        this.loginModalElement.addEventListener(
          "hidden.bs.modal",
          () => {
            for (const el of document.querySelectorAll(".modal-backdrop")) {
              el.remove();
            }

            document.body.classList.remove("modal-open");
            document.body.style = "";

            this.$emit("login-success", loggedInUser);

            this.loginForm = { email: "", senha: "" };
            this.loginError = null;
          },
          { once: true }
        );
      } catch (error) {
        console.error("Erro no login:", error);

        this.loginError = "incorreto"; 
      }
    },

    async handleCreateActivity() {

      if (!this.user || !this.user.id) {
        alert("Faça login para criar atividade!");
        return;
      }
      const form = this.newActivityForm;
      if (
        !form.tipo_atividade ||
        !form.distancia_percorrida ||
        !form.duracao_atividade ||
        !form.quantidade_calorias
      ) {
        this.formError = true;
        return;
      }

      try {
        const newActivityData = {
          ...this.newActivityForm,
          usuario_id: this.user.id, 
        };

        const response = await api.post("/api/activities", newActivityData);

        this.myActivities.unshift(response.data);

        this.$emit("activity-created");

        this.newActivityForm = {
          tipo_atividade: "",
          distancia_percorrida: null,
          duracao_atividade: null,
          quantidade_calorias: null,
        };
        this.formError = false;
      } catch (error) {
        console.error("Erro ao criar atividade:", error);
        this.formError = true;
      }
    },

    onPageChange(page) {
      if (page < 1 || page > this.totalPages) {
        return;
      }
      this.currentPage = page;
      this.fetchActivities(); 
    },
  }, 

  watch: {

    EstadoAtual(newView) {

      if (newView === "create") {
        this.fetchMyActivities(); 
      }

      if (newView === "home") {
        this.currentPage = 1; 
        this.fetchActivities(); 
      }
    },
  }, 

  mounted() {
    this.$nextTick(() => {
      const modalEl = document.getElementById("modalLogin");
      if (modalEl) {
        this.loginModalInstance = new Modal(modalEl);
        this.loginModalElement = modalEl;
      }
    });

    this.fetchActivities();
  }, 
};
</script>

<style>
#btn-login {
  background-color: #ffffff;
  color: #333333;
  border: 1px solid #333333;
  border-radius: 5px;
  width: 100px;
  height: 40px;
}
#btn-logout {
  background-color: #333333;
  color: #ffffff;
  border: none;
  border-radius: 5px;
  width: 100px;
  height: 40px;
}
.filter-bar {
  background-color: #3A406A;
  color: #ffffff;
  padding: 10px 0;
}
.filter {
  cursor: pointer;
  transition: background-color 0.3s;
}


.filter-active {
  background-color: #555555;
  font-weight: bold;
}
.btn-cancelar {
  border: 1px solid #333333 !important;
}
.btn-login-modal {
  background-color: #333333 !important;
  color: #ffffff !important;
}
.btn-criar-atividade {
  background-color: #333333 !important;
  color: #ffffff !important;
}
.pag-active a,
.pag-active a:hover {
  background-color: #483dad !important;
  color: #ffffff !important;
  border-color: #483dad !important;
}
.text-danger {
  color: red !important;
  font-size: 0.9em;
}
</style>
