import mysql.connector
from mysql.connector import Error

try:
    # Conexión a la base de datos MariaDB en el contenedor Docker
    print("Intentando conectar a la base de datos...")
    connection = mysql.connector.connect(
        host='172.17.0.3',        # Dirección IP del contenedor
        user='root',              # tu usuario
        password='olakase123',    # tu contraseña
        database='trabajito'            # base de datos POS
    )

    if connection.is_connected():
        print("Conexión exitosa a la base de datos")

        # Realizar una consulta simple para verificar si la conexión está funcionando
        cursor = connection.cursor()
        print("Ejecutando consulta...")
        cursor.execute("SHOW TABLES;")  # Consulta para verificar si hay tablas
        result = cursor.fetchall()

        if result:
            print("Tablas encontradas en la base de datos:")
            for row in result:
                print(row)
        else:
            print("No se encontraron tablas en la base de datos")

except Error as e:
    print(f"Error al conectar a la base de datos: {e}")

finally:
    if connection.is_connected():
        cursor.close()
        connection.close()
        print("Conexión cerrada")
