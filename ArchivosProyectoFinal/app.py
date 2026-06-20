from flask import Flask, jsonify, request
from flask_cors import CORS  # Importa CORS

# Configura Flask
app = Flask(__name__)
CORS(app)  # Habilita CORS para todas las rutas

# Datos de ejemplo (simulando una base de datos)
data = []

# Ruta GET
@app.route('/api/data', methods=['GET'])
def get_data():
    return jsonify(data)

# Ruta POST
@app.route('/api/data', methods=['POST'])
def post_data():
    new_data = request.json
    data.append(new_data)  # Agrega los nuevos datos a la lista
    return jsonify(new_data), 201

# Ruta para la página de inicio
@app.route('/')
def home():
    return "¡Bienvenido a la API!"

if __name__ == '__main__':
    app.run(debug=True)
