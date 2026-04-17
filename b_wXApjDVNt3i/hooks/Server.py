from flask import Flask, jsonify
from flask_cors import CORS
import serial
import threading

app = Flask(__name__)
CORS(app)

# ⚠️ عدل البورت حسب جهازك
SERIAL_PORT = 'COM3'
BAUD_RATE = 9600

ser = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=1)

latest_data = None

def parse_gps_data(line):
    try:
        parts = line.strip().split(',')

        if len(parts) != 6:
            return None

        return {
            "lat": float(parts[0]),
            "lng": float(parts[1]),
            "speed": float(parts[2]),
            "altitude": float(parts[3]),
            "satellites": int(parts[4]),
            "hdop": float(parts[5])
        }
    except:
        return None


def read_serial():
    global latest_data
    while True:
        try:
            if ser.in_waiting > 0:
                line = ser.readline().decode('utf-8').strip()
                data = parse_gps_data(line)

                if data:
                    latest_data = data
                    print("GPS:", data)

        except Exception as e:
            print("Error reading serial:", e)


@app.route('/gps', methods=['GET'])
def get_gps():
    if latest_data:
        return jsonify(latest_data)
    else:
        return jsonify({"error": "No GPS data yet"}), 500


if __name__ == '__main__':
    # Thread لقراءة الـ Serial
    thread = threading.Thread(target=read_serial)
    thread.daemon = True
    thread.start()

    print("Server running on http://127.0.0.1:5000/gps")
    app.run(host='0.0.0.0', port=5000)
