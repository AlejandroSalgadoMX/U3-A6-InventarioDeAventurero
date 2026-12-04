/*
Importar todas las librerias para nuestro proyecto
*/

import express from "express";
import cors from "cors";

import InventarioRouter from "../service/InventarioService.js";


/*
Crear la instancia de express
*/
const app = express();



/*
Configurar cors para permitir peticiones desde el frontend
*/
app.use(cors());



/*
Configurar express para que pueda recibir datos en formato json
 */
app.use(express.json());




/*
Ruta de prueba
*/
app.get("/", (request, response)=>{
    response.send("API del inventario del aventurero")
});


/*
Los servicios del inventario estan en service/InventarioService.js
*/
app.use("/inventario", InventarioRouter)

export default app;
