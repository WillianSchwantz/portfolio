import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateOrder,
  evaluateSoilRoutine,
  parseAndValidateSheet,
} from "./src/demo.ts";

test("Conferência de Pedidos: soma SKUs repetidos, diferencia falta e SKU desconhecido", () => {
  const p1002 = evaluateOrder("PED-1002", 3);
  assert.equal(p1002.status, "PENDENTE");
  assert.equal(p1002.items[1].missing, 2);

  const p1002Reposto = evaluateOrder("PED-1002", 8);
  assert.equal(p1002Reposto.status, "DISPONIVEL");

  const p1004 = evaluateOrder("PED-1004", 3);
  assert.equal(p1004.items.length, 1);
  assert.equal(p1004.items[0].requested, 14);
  assert.equal(p1004.items[0].missing, 2);

  const p1003 = evaluateOrder("PED-1003", 3);
  assert.equal(p1003.status, "REVISAO");
  assert.equal(p1003.items[0].available, null);
});

test("Conferência de Solo: separa Pilha A/B e bloqueia vazio pendente", () => {
  const inv = evaluateSoilRoutine("inversion");
  assert.equal(inv[1].pile, "B");
  assert.equal(inv[1].group, "MO");
  assert.equal(inv[1].canRelease, true);

  const pend = evaluateSoilRoutine("pending");
  assert.equal(pend[1].pile, "B");
  assert.equal(pend[1].canRelease, false);

  const ok = evaluateSoilRoutine("clean");
  assert.equal(ok[1].pile, "A");
});

test("Padronizador de Planilhas: mapeia colunas invertidas e barra data 31/02", () => {
  const entrada = [
    "Validade\tUnidades\tMaterial\tReferencia",
    "18/09/2027\t15\tLuva M\tcx 104",
    "31/02/2027\t0\tSeringa\tsr 210",
  ].join("\n");

  const res = parseAndValidateSheet(entrada);
  assert.equal(res.delimiter, "\t");
  assert.equal(res.rows.length, 2);
  assert.equal(res.rows[0].valid, true);
  assert.equal(res.rows[0].code, "CX-104");
  assert.equal(res.rows[0].isoDate, "2027-09-18");
  assert.equal(res.rows[1].valid, false);
  assert.match(res.csvPreview, /1;CX-104;Luva M;15;2027-09-18/);
  assert.doesNotMatch(res.csvPreview, /SR-210/);
});

test("Preserva campos entre aspas, identifica a linha original e rejeita colunas extras", () => {
  const result = parseAndValidateSheet(
    'SKU,Produto,Quantidade,Data\n\nL1,"Luva, azul; M",2,01/05/2027\nA,B,3,01/05/2027,extra',
  );
  assert.equal(result.rows[0].line, 3);
  assert.equal(result.rows[1].valid, false);
  assert.match(result.csvPreview, /L1;"Luva, azul; M";2;2027-05-01/);
});
