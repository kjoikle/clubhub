from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)

# Register Blueprints
from app.routes.clubs import clubs_bp
app.register_blueprint(clubs_bp)

from app.routes.events import events_bp
app.register_blueprint(events_bp)

from app.routes.users import users_bp
app.register_blueprint(users_bp)

from app.routes.resources import resources_bp
app.register_blueprint(resources_bp)

from app.routes.analytics import analytics_bp
app.register_blueprint(analytics_bp)

# Allow React dev server to talk to Flask
CORS(app, origins=["http://127.0.0.1:3000", "http://localhost:3000"])

@app.route('/api/message', methods=["GET"])
def get_message():
    return jsonify({"message": "Hello from Flask"})

if __name__ == '__main__':
    # host="0.0.0.0" lets you use both localhost and 127.0.0.1
    app.run(debug=True, port=5050, host="0.0.0.0")
