from flask import Flask, request, jsonify
import json
import os

# configure static_folder to point at workspace root so our HTML/CSS/JS
# files can reside alongside app.py instead of inside a "static" directory
app = Flask(__name__, static_folder='.')

DATA_FILE = 'data.json'

def load_data():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r') as f:
            return json.load(f)
    return {'claimed': [12, 0, 0, 0]}

def save_data(data):
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f)

@app.route('/api/data', methods=['GET'])
def get_data():
    return jsonify(load_data())

@app.route('/api/claim/<int:stage>', methods=['POST'])
def claim(stage):
    data = request.get_json()
    password = data.get('password')
    if password != 'nevertouchforfun':
        return jsonify({'error': 'Incorrect password'}), 403

    json_data = load_data()
    totals = [20, 100, 300, 700]
    unlocked = [True, json_data['claimed'][0] >= 20, json_data['claimed'][1] >= 100, json_data['claimed'][2] >= 300]

    i = stage - 1
    if not unlocked[i] or json_data['claimed'][i] >= totals[i]:
        return jsonify({'error': 'Cannot claim'}), 400

    json_data['claimed'][i] += 1
    save_data(json_data)
    return jsonify(json_data)

# root URL serves index.html directly from filesystem
@app.route('/')
def index():
    return app.send_static_file('index.html')

# catch-all for other static assets (CSS/JS/images) placed next to app.py
@app.route('/<path:path>')
def static_files(path):
    return app.send_static_file(path)

if __name__ == '__main__':
    import os
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)