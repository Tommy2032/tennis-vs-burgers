components {
  id: "burger_spawner"
  component: "/main/level5/burger_spawner.script"
}
embedded_components {
  id: "burger_factory"
  type: "factory"
  data: "prototype: \"/main/level5/burger_enemy.go\"\n"
  ""
}
embedded_components {
  id: "fries_factory"
  type: "factory"
  data: "prototype: \"/main/level5/fries_enemy.go\"\n"
  ""
}
embedded_components {
  id: "pizza_factory"
  type: "factory"
  data: "prototype: \"/main/level5/pizza_enemy.go\"\n"
  ""
}
embedded_components {
  id: "cola_factory"
  type: "factory"
  data: "prototype: \"/main/level5/cola_enemy.go\"\n"
  ""
}
embedded_components {
  id: "gate_factory"
  type: "factory"
  data: "prototype: \"/main/level5/upgrade_gate.go\"\n"
  ""
}
embedded_components {
  id: "barrel_factory"
  type: "factory"
  data: "prototype: \"/main/level5/explosive_barrel.go\"\n"
  ""
}
embedded_components {
  id: "car_factory"
  type: "factory"
  data: "prototype: \"/main/level5/mafia_car.go\"\n"
  ""
}
