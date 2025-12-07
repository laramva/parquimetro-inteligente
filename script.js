/* Classe que representa o parquímetro e suas regras de negócio */
class ParkingMeter {
    constructor() {
        this.valorMinimo = 1.0;
        this.faixa30 = 1.0;
        this.faixa60 = 1.75;
        this.faixa120 = 3.0;
    }

    /* Recebe um valor e retorna um objeto com tempo, valor utilizado, troco e mensagens */
    calcularTicket(valorInserido) {
        const valor = this.normalizarValor(valorInserido);

        if (isNaN(valor) || valor <= 0) {
            return {
                valido: false,
                mensagemErro: "Digite um valor numérico válido.",
                tempoMinutos: 0,
                valorUsado: 0,
                troco: 0,
                mensagemExtra: ""
            };
        }

        if (valor < this.valorMinimo) {
            return {
                valido: false,
                mensagemErro: "Valor insuficiente. O mínimo para emitir ticket é R$ 1,00.",
                tempoMinutos: 0,
                valorUsado: 0,
                troco: 0,
                mensagemExtra: ""
            };
        }

        let tempoMinutos;
        let valorUsado;

        if (valor < this.faixa60) {
            tempoMinutos = 30;
            valorUsado = this.faixa30;
        } else if (valor < this.faixa120) {
            tempoMinutos = 60;
            valorUsado = this.faixa60;
        } else {
            tempoMinutos = 120;
            valorUsado = this.faixa120;
        }

        const troco = this.arredondarDinheiro(valor - valorUsado);
        const mensagemExtra = tempoMinutos === 120
            ? "Tempo máximo permitido atingido para este ticket."
            : "Você ainda pode inserir novo valor em outra operação para ampliar o tempo.";

        return {
            valido: true,
            mensagemErro: "",
            tempoMinutos,
            valorUsado,
            troco,
            mensagemExtra
        };
    }

    /* Converte string com vírgula em número */
    normalizarValor(valor) {
        if (typeof valor === "string") {
            const tratado = valor.replace(",", ".");
            return Number(tratado);
        }
        return Number(valor);
    }

    /* Evita problemas de ponto flutuante em dinheiro */
    arredondarDinheiro(valor) {
        return Math.round(valor * 100) / 100;
    }
}

/* Classe responsável por controlar a interface e eventos */
class ParkingMeterUI {
    constructor(parkingMeter) {
        this.parkingMeter = parkingMeter;

        this.inputValor = document.getElementById("valor");
        this.form = document.getElementById("form-parquimetro");
        this.campoTempo = document.getElementById("tempo");
        this.campoValorUsado = document.getElementById("valor-usado");
        this.campoTroco = document.getElementById("troco");
        this.campoErro = document.getElementById("mensagem-erro");
        this.campoExtra = document.getElementById("mensagem-extra");
        this.painelResultado = document.querySelector(".panel-result");

        this.inicializarEventos();
    }

    inicializarEventos() {
        this.form.addEventListener("submit", (event) => {
            event.preventDefault();
            this.processarCalculo();
        });

        this.inputValor.addEventListener("focus", () => {
            this.limparMensagens();
        });
    }

    processarCalculo() {
        const valorDigitado = this.inputValor.value.trim();
        const resultado = this.parkingMeter.calcularTicket(valorDigitado);

        if (!resultado.valido) {
            this.mostrarErro(resultado.mensagemErro);
            this.atualizarResultado("--", "--", "--");
            return;
        }

        this.limparMensagens();

        const tempoFormatado = this.formatarTempo(resultado.tempoMinutos);
        const valorUsadoFormatado = this.formatarMoeda(resultado.valorUsado);
        const trocoFormatado = this.formatarMoeda(resultado.troco);

        this.atualizarResultado(tempoFormatado, valorUsadoFormatado, trocoFormatado);
        this.campoExtra.textContent = resultado.mensagemExtra;
        this.aplicarHighlightResultado();
    }

    atualizarResultado(tempo, valorUsado, troco) {
        this.campoTempo.textContent = tempo;
        this.campoValorUsado.textContent = valorUsado;
        this.campoTroco.textContent = troco;
    }

    mostrarErro(mensagem) {
        this.campoErro.textContent = mensagem;
        this.inputValor.classList.remove("shake");
        void this.inputValor.offsetWidth;
        this.inputValor.classList.add("shake");
    }

    limparMensagens() {
        this.campoErro.textContent = "";
        this.campoExtra.textContent = "";
    }

    aplicarHighlightResultado() {
        this.painelResultado.classList.remove("highlight");
        void this.painelResultado.offsetWidth;
        this.painelResultado.classList.add("highlight");
    }

    formatarTempo(minutos) {
        if (minutos === 0 || minutos === "--") {
            return "--";
        }
        if (minutos < 60) {
            return `${minutos} minutos`;
        }
        const horas = minutos / 60;
        return `${minutos} minutos (${horas.toFixed(1)} h)`;
    }

    formatarMoeda(valor) {
        if (valor === "--") {
            return "--";
        }
        return valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
            minimumFractionDigits: 2
        });
    }
}

/* Inicialização da aplicação */
document.addEventListener("DOMContentLoaded", () => {
    const parkingMeter = new ParkingMeter();
    new ParkingMeterUI(parkingMeter);
});
