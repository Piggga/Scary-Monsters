const robotModels = {
  tanque: {
    name: "Tanque", role: "Blindagem pesada", icon: "T", color: "cyan",
    maxHp: 130, maxEp: 50, attackBonus: 0, rechargeBonus: 0
  },
  velocista: {
    name: "Velocista", role: "Alta recarga", icon: "V", color: "yellow",
    maxHp: 100, maxEp: 65, attackBonus: 0, rechargeBonus: 10
  },
  artilheiro: {
    name: "Artilheiro", role: "Ataque pesado", icon: "A", color: "pink",
    maxHp: 100, maxEp: 50, attackBonus: 3, rechargeBonus: 0
  }
};

const actions = {
  quick: { name: "Ataque Rápido", cost: 10 },
  heavy: { name: "Ataque Pesado", cost: 25 },
  defend: { name: "Defender", cost: 5 },
  recharge: { name: "Recarregar", cost: 0 }
};

let selectedRobot = "tanque";
let battle = null;

const selectionScreen = document.querySelector("#selectionScreen");
const battleScreen = document.querySelector("#battleScreen");
const winnerScreen = document.querySelector("#winnerScreen");
const playerVisual = document.querySelector("#fighterPlayer");
const cpuVisual = document.querySelector("#fighterCpu");
const battleLog = document.querySelector("#battleLog");

function createRobotChoices() {
  const container = document.querySelector("#robotChoices");
  container.innerHTML = "";

  Object.entries(robotModels).forEach(([id, model]) => {
    const card = document.createElement("button");
    card.className = `robotCard ${selectedRobot === id ? "selected" : ""}`;
    card.innerHTML = `
      <span class="miniRobot ${model.color}">${model.icon}</span>
      <span><strong>${model.name}</strong><small>${model.role}</small></span>
      <span class="statsPreview">${model.maxHp} HP<br>${model.maxEp} EP</span>`;

    card.addEventListener("click", () => {
      selectedRobot = id;
      createRobotChoices();
    });
    container.appendChild(card);
  });
}

function makeFighter(modelId) {
  const model = robotModels[modelId];
  return {
    ...model,
    hp: model.maxHp,
    ep: model.maxEp,
    defending: false,
    recharging: false
  };
}

function startBattle() {
  const cpuIds = Object.keys(robotModels).filter(id => id !== selectedRobot);
  const cpuId = cpuIds[Math.floor(Math.random() * cpuIds.length)];

  battle = {
    player: makeFighter(selectedRobot),
    cpu: makeFighter(cpuId),
    turn: 1,
    over: false
  };

  battleLog.innerHTML = "";
  addLog(`Você escolheu ${battle.player.name}. Seu oponente é ${battle.cpu.name}.`, "system");
  selectionScreen.classList.add("hidden");
  winnerScreen.classList.add("hidden");
  battleScreen.classList.remove("hidden");
  renderBattle();
}

function renderFighter(element, fighter, label) {
  const hpPercent = Math.max(0, fighter.hp / fighter.maxHp * 100);
  const epPercent = Math.min(100, fighter.ep / fighter.maxEp * 100);
  const stateClass = fighter.defending ? "guarding" : "";

  element.className = `fighter ${label === "Você" ? "fighterOne" : "fighterTwo"} ${stateClass}`;
  element.innerHTML = `
    <div class="fighterTag">${label}</div>
    <div class="robotVisual ${fighter.color}">
      <div class="antenna"></div><div class="head"><span>${fighter.icon}</span></div>
      <div class="body"><i></i><i></i></div>
    </div>
    <h2>${fighter.name}</h2><p class="role">${fighter.role}</p>
    <div class="meterBlock">
      <div class="meterLabel"><span>Vida</span><strong>${fighter.hp}/${fighter.maxHp}</strong></div>
      <div class="meter hp"><span style="width:${hpPercent}%"></span></div>
    </div>
    <div class="meterBlock">
      <div class="meterLabel"><span>Energia</span><strong>${fighter.ep}/${fighter.maxEp}</strong></div>
      <div class="meter energy"><span style="width:${epPercent}%"></span></div>
    </div>`;
}

function renderBattle() {
  if (!battle) return;
  renderFighter(playerVisual, battle.player, "Você");
  renderFighter(cpuVisual, battle.cpu, "CPU");
  document.querySelector("#roundNumber").textContent = battle.turn;
  document.querySelector("#turnTitle").textContent = "Sua vez";

  document.querySelectorAll(".actionButton").forEach(button => {
    const action = button.dataset.action;
    button.disabled = battle.over || battle.player.ep < actions[action].cost;
  });
}

function randomFrom(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function addLog(message, type = "normal") {
  const entry = document.createElement("p");
  entry.className = type;
  entry.textContent = message;
  battleLog.prepend(entry);
}

function executeAction(attacker, defender, actionId) {
  const action = actions[actionId];

  attacker.defending = false;
  attacker.recharging = false;

  if (actionId === "quick" || actionId === "heavy") {
    if (attacker.ep < action.cost) return;
    attacker.ep -= action.cost;

    let damage = actionId === "quick"
      ? randomFrom(10, 15)
      : randomFrom(25, 35);
    damage += attacker.attackBonus;

    if (defender.defending) {
      damage = Math.floor(damage * 0.30);
    } else if (defender.recharging) {
      damage = Math.floor(damage * 1.20);
    }

    defender.hp = Math.max(0, defender.hp - damage);

    let detail = defender.defending
      ? ` ${defender.name} defendeu e reduziu o dano em 70%.`
      : defender.recharging
        ? ` ${defender.name} estava vulnerável e recebeu 20% a mais de dano.`
        : "";

    addLog(`${attacker.name} usou ${action.name} e causou ${damage} de dano.${detail}`, "attack");

  } else if (actionId === "defend") {
    if (attacker.ep < action.cost) return;
    attacker.ep -= action.cost;
    attacker.defending = true;
    addLog(`${attacker.name} usou Defender e reduzirá o próximo dano em 70%.`, "defense");

  } else if (actionId === "recharge") {
    const restored = Math.min(25 + attacker.rechargeBonus, attacker.maxEp - attacker.ep);
    attacker.ep += restored;
    attacker.recharging = true;
    addLog(`${attacker.name} recarregou ${restored} pontos de energia e ficou vulnerável.`, "energy");
  }
}

function chooseCpuAction() {
  const possible = ["quick", "defend", "recharge"];
  if (battle.cpu.ep >= 25) possible.push("heavy");

  // A CPU recarrega ou defende quando está com pouca energia.
  if (battle.cpu.ep < 10) return "recharge";
  return possible[Math.floor(Math.random() * possible.length)];
}

function playTurn(playerAction) {
  if (!battle || battle.over) return;

  document.querySelectorAll(".actionButton").forEach(button => button.disabled = true);
  executeAction(battle.player, battle.cpu, playerAction);

  if (battle.cpu.hp <= 0) {
    renderBattle();
    endBattle(battle.player);
    return;
  }

  const cpuAction = chooseCpuAction();
  executeAction(battle.cpu, battle.player, cpuAction);

  if (battle.player.hp <= 0) {
    renderBattle();
    endBattle(battle.cpu);
    return;
  }

  battle.turn++;
  renderBattle();

  // Remove o estado visual de vulnerabilidade/defesa após um pequeno intervalo.
  window.setTimeout(() => renderBattle(), 250);
}

function endBattle(winner) {
  battle.over = true;
  winnerScreen.classList.remove("hidden");
  battleScreen.classList.add("hidden");

  document.querySelector("#winnerTitle").textContent = `${winner.name} venceu!`;
  document.querySelector("#winnerText").textContent =
    `${winner.name} venceu a arena após ${battle.turn} turno${battle.turn === 1 ? "" : "s"}. ` +
    `Vida restante: ${winner.hp}/${winner.maxHp}.`;
  document.querySelector("#winnerIcon").textContent = winner.icon;
}

function resetForSelection() {
  battle = null;
  winnerScreen.classList.add("hidden");
  battleScreen.classList.add("hidden");
  selectionScreen.classList.remove("hidden");
  document.querySelector("#roundNumber").textContent = 1;
}

createRobotChoices();

document.querySelector("#startButton").addEventListener("click", startBattle);
document.querySelector("#rematchButton").addEventListener("click", startBattle);
document.querySelector("#changeButton").addEventListener("click", resetForSelection);

document.querySelectorAll(".actionButton").forEach(button => {
  button.addEventListener("click", () => playTurn(button.dataset.action));
});
