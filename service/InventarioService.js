import { Router } from "express";

const InventarioRouter = Router();


let inventario = [
    {
        id: 1,
        nombre: "Poción de vida",
        tipo: "CONSUMIBLE",
        cantidad: 5,
        valor: 50
    },
    {
        id: 2,
        nombre: "Espada de hierro",
        tipo: "ARMA",
        cantidad: 1,
        valor: 250
    },
    {
        id: 3,
        nombre: "Escudo de madera",
        tipo: "ARMADURA",
        cantidad: 1,
        valor: 100
    }
];

/*
Tipos de objeto permitidos
*/
const TIPOS_VALIDOS = ["ARMA", "ARMADURA", "CONSUMIBLE"]

/*
Generacion de IDs
Como no hay base de datos, se usa un contador que siempre aumenta.
Empieza en el ID mas alto que ya existe + 1 y nunca se reutiliza,
aunque se elimine un objeto, asi se evita duplicar IDs.
*/
let siguienteId = inventario.reduce((max, objeto) => Math.max(max, objeto.id), 0) + 1

/*
Funcion para validar que el ID de la ruta sea un numero entero positivo
Regresa el numero si es valido o null si no lo es
*/
function validarId(id){
    if(!/^\d+$/.test(id)){
        return null
    }
    const numero = parseInt(id)
    return numero > 0 ? numero : null
}


//Consultar todos los objetos del inventario
InventarioRouter.get("/", (request, response)=>{

    response.status(200).json(inventario)

})


//Registrar un objeto en el inventario
InventarioRouter.post("/", (request, response)=>{
    //Obtener la informacion del body
    const body = request.body ?? {}
    const {nombre, tipo, cantidad, valor} = body

    //Validaciones
    //Solo se permiten estos campos, el id se genera automaticamente
    const camposPermitidos = ["nombre", "tipo", "cantidad", "valor"]
    const camposExtra = Object.keys(body).filter(campo => !camposPermitidos.includes(campo))
    if(camposExtra.length > 0){
        return response.status(400).json({error: `Campos no permitidos: ${camposExtra.join(", ")}`})
    }

    //Nombre
    if(nombre === undefined){
        return response.status(400).json({error: "El nombre es obligatorio"})
    }

    if(typeof nombre !== "string" || nombre.trim() === ""){
        return response.status(400).json({error: "El nombre debe ser un texto y no puede estar vacio"})
    }

    //Tipo
    if(tipo === undefined){
        return response.status(400).json({error: "El tipo es obligatorio"})
    }

    if(typeof tipo !== "string" || !TIPOS_VALIDOS.includes(tipo.trim().toUpperCase())){
        return response.status(400).json({error: "El tipo debe ser ARMA, ARMADURA o CONSUMIBLE"})
    }

    //Cantidad
    if(cantidad === undefined){
        return response.status(400).json({error: "La cantidad es obligatoria"})
    }

    if(!Number.isInteger(cantidad)){
        return response.status(400).json({error: "La cantidad debe ser un numero entero"})
    }

    if(cantidad <= 0){
        return response.status(400).json({error: "La cantidad debe ser mayor a cero"})
    }

    //Valor
    if(valor === undefined){
        return response.status(400).json({error: "El valor es obligatorio"})
    }

    if(typeof valor !== "number" || !Number.isFinite(valor)){
        return response.status(400).json({error: "El valor debe ser un numero"})
    }

    if(valor < 0){
        return response.status(400).json({error: "El valor no puede ser negativo"})
    }

    //Logica
    const nuevoObjeto = {
        id: siguienteId++,
        nombre: nombre.trim(),
        tipo: tipo.trim().toUpperCase(),
        cantidad,
        valor
    }

    inventario.push(nuevoObjeto)

    //Mandar Respuesta
    response.status(201).json({message: "Objeto registrado correctamente", objeto: nuevoObjeto})
})


//Usar un objeto del inventario (resta una unidad)
InventarioRouter.patch("/:id/usar", (request, response)=>{
    //Obtener id de la ruta
    const id = validarId(request.params.id)

    //Validaciones
    if(id === null){
        return response.status(400).json({error: "El ID debe ser un numero entero positivo"})
    }

    //Logica
    //findIndex regresa la posicion del objeto o -1 si no existe
    const indice = inventario.findIndex(objeto => objeto.id === id)
    if(indice === -1){
        return response.status(404).json({error: "Objeto no encontrado"})
    }

    const objeto = inventario[indice]

    //No se permite usar un objeto sin unidades
    if(objeto.cantidad <= 0){
        return response.status(400).json({error: `No quedan unidades de ${objeto.nombre}`})
    }

    //Restar una unidad
    objeto.cantidad -= 1

    //Si la cantidad llega a cero se elimina del inventario
    if(objeto.cantidad === 0){
        //splice elimina el objeto del arreglo
        inventario.splice(indice, 1)

        //Mandar Respuesta
        return response.status(200).json({message: `Se uso la ultima unidad de ${objeto.nombre}, se elimino del inventario`, objeto})
    }

    //Mandar Respuesta
    response.status(200).json({message: `Se uso una unidad de ${objeto.nombre}`, objeto})
})


//Exportar Archivo
export default InventarioRouter;
