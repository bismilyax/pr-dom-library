"use strict";
// 5.1.A.1 Первый defer-скрипт
console.log("order.js выполняется первым");
console.log("DOM готов?", document.querySelector("h1") !== null);
