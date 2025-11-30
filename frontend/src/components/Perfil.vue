<template>
  <div id="body-perfil">
    <figure class="text-center">
      <img :src="FotoPerfil" alt="Foto Perfil" id="logoImage" class="rounded-circle" />
    </figure>
    <h1 class="text-center text-white">
      {{ NomePerfil }}
    </h1>

    <div class="row text-white text-center">
      <div class="col">
        <h3 class="quant-atv">{{ Quantidade_Atividades }}</h3>
        <h4 class="quant-atv">Qtd. Atividades</h4>
      </div>
      <div class="col">
        <h3 class="quant-atv">{{ Quantidade_Calorias }}</h3>
        <h4 class="quant-atv">Qtd. Calorias</h4>
      </div>
    </div>

    <div class="d-grid">
      <button
        class="text-center btn-atv"
        :disabled="!seLogado"
        :class="{ 'active-btn': EstadoAtual === 'create' }"
        @click="$emit('navegar', 'create')"
      >
      <img v-if="seLogado" src="/progresso.svg" alt="progress icon" width="20" height="20" />
      Atividade
      </button>
    </div>

    <Rodape />
  </div>
</template>

<script>
import Rodape from "./Rodape.vue";

export default {
  name: "Perfil",

  components: { 
    Rodape 
  },

  props: {
    seLogado: Boolean, 
    EstadoAtual: String, 
    NomePerfil: String, 
    FotoPerfil: String, 
    Quantidade_Atividades: Number, 
    Quantidade_Calorias: Number,
  }
}
</script>

<style>

#body-perfil {
  background-color: #3A406A; 
  color: #ffffff; 
  min-height: 100vh; 
  position: relative; 
  padding-bottom: 250px; 
}

#logoImage {
  width: 200px;
  height: 200px;
  object-fit: cover;
  border: 5px solid #FFFFFF;
}

.quant-atv {
  color: #ffffff !important;
}

.btn-atv {
  background: none;
  border: none;
  color: #ffffff;
  padding: 10px;
  font-size: 1.2rem;
  border-top: 1px solid #ffffff; 
  border-bottom: 1px solid #ffffff;
}

.btn-atv:disabled {
  color: #777;
  border-color: #777; 
  cursor: not-allowed;
}

.btn-atv.active-btn {
  background-color: #483DAD; 
  color: #FFFFFF;
}
</style>