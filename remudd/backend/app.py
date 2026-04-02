import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from risk_scorer import analyze_manifest
from drift_detector import detect_drift
from cross_browser_scorer import score_cross_browser
from database import init_db, insert_record, get_history, insert_drift_record, get_drift_history

app = Flask(__name__)
# Enable CORS for the React frontend
CORS(app)

# Initialize database on startup
init_db()

@app.route('/analyze', methods=['POST'])
def analyze():
    if 'file' not in request.files:
        return jsonify({"error": "No file uploaded. Please upload a manifest.json."}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "Empty file uploaded."}), 400
        
    try:
        manifest_data = json.load(file)
        
        if 'permissions' not in manifest_data:
            return jsonify({"error": "Invalid manifest. Missing 'permissions' field."}), 400
            
        report = analyze_manifest(manifest_data)
        
        ext_name = manifest_data.get('name', file.filename)
        if not isinstance(ext_name, str):
            ext_name = str(ext_name)
            
        insert_record(ext_name, report['score'], report['category'])
        report['name'] = ext_name
        return jsonify(report), 200
        
    except json.JSONDecodeError:
        return jsonify({"error": "Invalid format. The file is not a valid JSON document."}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/history', methods=['GET'])
def history():
    try:
        records = get_history()
        return jsonify(records), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/compare', methods=['POST'])
def compare():
    if 'file_before' not in request.files or 'file_after' not in request.files:
        return jsonify({"error": "Both file_before and file_after are required."}), 400
        
    f_before = request.files['file_before']
    f_after = request.files['file_after']
    
    try:
        manifest_old = json.load(f_before)
        manifest_new = json.load(f_after)
        
        report = detect_drift(manifest_old, manifest_new)
        
        ext_name = manifest_new.get('name', f_after.filename)
        if not isinstance(ext_name, str):
            ext_name = str(ext_name)
            
        insert_drift_record(ext_name, report['drift_score'], report['drift_severity'])
        report['name'] = ext_name
        return jsonify(report), 200
        
    except json.JSONDecodeError:
        return jsonify({"error": "One or both files contain invalid JSON."}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/drift/history', methods=['GET'])
def drift_history():
    try:
        records = get_drift_history()
        return jsonify(records), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/cross-browser', methods=['POST'])
def analyze_cross_browser():
    manifests = {}
    
    for browser in ["chrome", "firefox", "edge"]:
        file_key = f"{browser}_file"
        if file_key in request.files and request.files[file_key].filename != '':
            try:
                manifests[browser] = json.load(request.files[file_key])
            except json.JSONDecodeError:
                return jsonify({"error": f"Invalid format in {browser} manifest."}), 400
                
    if not manifests:
        return jsonify({"error": "No valid manifests provided for comparison."}), 400
        
    try:
        report = score_cross_browser(manifests)
        return jsonify(report), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/analyze-json', methods=['POST'])
def analyze_json():
    """Accepts raw JSON payload instead of a multipart file."""
    try:
        manifest_data = request.get_json()
        if not manifest_data:
            return jsonify({"error": "No JSON payload provided."}), 400
            
        if 'permissions' not in manifest_data:
            return jsonify({"error": "Invalid manifest. Missing 'permissions' field."}), 400
            
        report = analyze_manifest(manifest_data)
        
        ext_name = manifest_data.get('name', 'Unknown Extension')
        if not isinstance(ext_name, str):
            ext_name = str(ext_name)
            
        insert_record(ext_name, report['score'], report['category'])
        report['name'] = ext_name
        return jsonify(report), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
