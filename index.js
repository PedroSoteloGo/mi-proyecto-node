const express = require('express')
const sqlite = require('sqlite3')




const app = express()

const PORT = process.env.PORT || 3000;
//********** */ ----------Configuraciones -------*/

app.set('view engine', 'ejs')

//****************Middlewere ****************/

app.use(express.static('public'))
app.use(express.urlencoded({ extended: false }))

//***************** Conexion a la base de Datos ***** */
const base_datos = new sqlite.Database('datos.db', sqlite.OPEN_READWRITE, (error) => {
    if (error) {
        console.log("Error al conextarse a las bases de datos")
    } else {
        console.log('Se conecto a la base de datos con exito')
    }
})


//***************Rutas ****************** */

app.get('/', (req, res) => {
    let sql = 'select productos.id, nombre, marcas.marca, precio, stock from productos, marcas where productos.marca = marcas.id'
    base_datos.all(sql, (error, resultado) => {
        if (error) {
            console.log("Error en la consulta a la base de datos")

        } else {
            sql = 'select * from marcas'
            base_datos.all(sql, (error, marcas) => {
                if (error) {
                    console.log("Error al obtener las marcas")
                } else {
                    res.render('principal.ejs', { resultado, marcas })
                }

            })

        }
    })


})

app.post('/nuevo', (req, res) => {
    const { nombre, marca, precio, stock } = req.body
    const sql = 'insert into productos (nombre, marca, precio, stock) values (?,?,?,?)'
    base_datos.run(sql, [nombre, marca, precio, stock], (error) => {
        if (error) {
            console.log('Error al insertar producto')
        } else {
            res.redirect('/')
        }
    })
})

app.get('/eliminar', (req, res) => {
    const id = req.query.id
    const sql = 'delete from productos where id=?'
    base_datos.run(sql, [id], (error) => {
        if (error) {
            console.log('Error al eliminar el producto')
        } else {
            res.redirect('/')
        }

    })
})

app.get('/editar', (req, res) => {
    const id = req.query.id
    let sql = 'select * from productos where id=?'
    base_datos.all(sql, [id], (error, fila) => {
        if (error) {
            console.log('Error al editar producto')
        } else {
            sql = 'select * from marcas'
            base_datos.all(sql, (error, marcas)=>{
                if(error){
                    console.log('Error al consultar marca')
                }else{
                      res.render('editar.ejs', {fila, marcas})

                }
            })
         
        }
    })
})

app.post('/editar', (req, res) => {
    const { id, nombre, marca, precio, stock } = req.body
    const sql = "update productos set nombre=?, marca=?, precio=?, stock=? where id=?"
    base_datos.run(sql, [nombre, marca, precio, stock, id], (error) => {
        if (error) {
            console.log('Error al actualizar el producto')
        } else {
            res.redirect('/')
        }
    })
})

app.post('/buscar', (req, res) => {
    const nombre = req.body.buscar
    let sql = 'select productos.id, nombre, marcas.marca, precio, stock from productos, marcas where productos.marca = marcas.id and nombre like ?'
    base_datos.all(sql, [nombre + '%'], (error, resultado) => {
        if (error) {
            console.log('Error al buscar el producto')

        } else {
            sql = 'select * from marcas'
            base_datos.all(sql, (error, marcas) => {
                if (error) {
                    console.log("Error al obtener las marcas")
                } else {
                    res.render('principal.ejs', { resultado, marcas })
                }

            })

        }
    })
})

app.get('/marcas', (req, res) => {
    const sql = 'select * from marcas order by marca'
    base_datos.all(sql, (error, filas) => {
        if (error) {
            console.log('Error al consultar la BD')
        } else {
            res.render('marcas.ejs', { filas })
        }
    })
})

app.post('/nueva_marca', (req, res) => {
    const marca = req.body.marca;
    const sql = 'insert into marcas (marca) values (?)'
    base_datos.run(sql, [marca], (error) => {
        if (error) {
            console.log('Fallo al insertar marca')
        } else {
            res.redirect('/marcas')
        }
    })
})

app.get('/editar_marca', (req, res) => {
    const id = req.query.id
    const sql = 'select * from marcas where id=?'
    base_datos.all(sql, [id], (error, fila) => {
        if (error) {
            console.log('Error al consultar la marca ')
        } else {
            res.render('editar_marca.ejs', { fila })
        }
    })
})

app.post('/editar_marca', (req, res) => {
    const { id, marca } = req.body
    const sql = "update marcas set  marca=? where id=?"
    base_datos.run(sql, [marca, id], (error) => {
        if (error) {
            console.log('Error al actualizar la marca')
        } else {
            res.redirect('/')
        }
    })
})

app.get('/eliminar_marca', (req, res) => {
    const id = req.query.id;
    const sql = 'select * from marcas where id= ? '
    base_datos.all(sql, [id], (error) => {
        if (error) {
            console.log('no se logro eliminar')
        } else {
            res.redirect('/marcas')
        }
    })
})

//**************** Ejecucion del servidor  */
app.listen(PORT, () => {
    console.log('El servidor se conecto con exito')
})