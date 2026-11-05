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
  id: "debris_factory"
  type: "factory"
  data: "prototype: \"/main/level5/debris.go\"\n"
  ""
}
