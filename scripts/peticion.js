async function main(){
    const response = await fetch("http://localhost:3000/inventario", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            nombre: "Arco largo",
            tipo: "ARMA",
            cantidad: 1,
            valor: 180
        })
    })
    const data = await response.json();
    console.log(data);
}

main();
