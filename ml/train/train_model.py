import tensorflow as tf
import numpy as np
import pandas as pd
import os
import json
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

def create_sample_data():
    """Create sample battery data for training"""
    np.random.seed(42)
    n_samples = 2000
    
    # Generate realistic battery features
    voltage = np.random.normal(3.7, 0.3, n_samples)
    current = np.random.normal(1.0, 0.5, n_samples)
    temperature = np.random.normal(25, 10, n_samples)
    charge_cycles = np.random.randint(0, 1500, n_samples)
    time_since_charge = np.random.uniform(0, 24, n_samples)  # hours
    
    # Calculate battery health based on realistic factors
    base_health = 100
    cycle_degradation = charge_cycles * 0.04  # 4% per 100 cycles
    temp_degradation = np.maximum(0, (temperature - 25) * 0.2)  # heat damage
    voltage_degradation = np.abs(voltage - 3.7) * 5  # voltage stress
    
    health = base_health - cycle_degradation - temp_degradation - voltage_degradation
    health = np.clip(health, 10, 100)  # Keep between 10-100%
    
    # Add some noise
    health += np.random.normal(0, 2, n_samples)
    health = np.clip(health, 0, 100)
    
    features = np.column_stack([voltage, current, temperature, charge_cycles, time_since_charge])
    
    return features, health

def create_model():
    """Create the neural network model"""
    model = tf.keras.Sequential([
        tf.keras.layers.Dense(128, activation='relu', input_shape=(5,)),
        tf.keras.layers.Dropout(0.3),
        tf.keras.layers.Dense(64, activation='relu'),
        tf.keras.layers.Dropout(0.2),
        tf.keras.layers.Dense(32, activation='relu'),
        tf.keras.layers.Dense(16, activation='relu'),
        tf.keras.layers.Dense(1, activation='sigmoid')  # Output 0-1, will scale to 0-100
    ])
    
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='mse',
        metrics=['mae', 'mse']
    )
    
    return model

def train_model():
    """Train the battery health prediction model"""
    print("🔋 Creating training data...")
    X, y = create_sample_data()
    
    # Scale features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    # Scale target to 0-1 range for better training
    y_scaled = y / 100.0
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y_scaled, test_size=0.2, random_state=42
    )
    
    print("🧠 Creating model...")
    model = create_model()
    
    # Callbacks
    early_stopping = tf.keras.callbacks.EarlyStopping(
        monitor='val_loss', patience=10, restore_best_weights=True
    )
    
    reduce_lr = tf.keras.callbacks.ReduceLROnPlateau(
        monitor='val_loss', factor=0.5, patience=5, min_lr=1e-6
    )
    
    print("🚀 Training model...")
    history = model.fit(
        X_train, y_train,
        epochs=100,
        batch_size=32,
        validation_split=0.2,
        callbacks=[early_stopping, reduce_lr],
        verbose=1
    )
    
    # Evaluate
    test_loss, test_mae, test_mse = model.evaluate(X_test, y_test, verbose=0)
    print(f"📊 Test Results:")
    print(f"   MAE: {test_mae * 100:.2f}%")
    print(f"   MSE: {test_mse * 100:.2f}")
    print(f"   Loss: {test_loss:.4f}")
    
    # Save model
    model_dir = 'battery_model'
    os.makedirs(model_dir, exist_ok=True)
    
    # Save as SavedModel format
    model.save(model_dir)
    
    # Save scaler parameters
    scaler_params = {
        'mean': scaler.mean_.tolist(),
        'scale': scaler.scale_.tolist()
    }
    
    with open(os.path.join(model_dir, 'scaler_params.json'), 'w') as f:
        json.dump(scaler_params, f)
    
    print(f"✅ Model saved to {model_dir}/")
    
    # Save sample data for testing
    sample_data = {
        'features': X[:10].tolist(),
        'targets': y[:10].tolist(),
        'feature_names': ['voltage', 'current', 'temperature', 'charge_cycles', 'time_since_charge']
    }
    
    with open('../data/sample_data.json', 'w') as f:
        json.dump(sample_data, f, indent=2)
    
    print("✅ Sample data saved to ../data/sample_data.json")
    
    return model, scaler

if __name__ == "__main__":
    print("🔋 BatteryGuardian ML Model Training")
    print("=" * 40)
    
    # Ensure data directory exists
    os.makedirs('../data', exist_ok=True)
    os.makedirs('../models', exist_ok=True)
    
    model, scaler = train_model()
    
    print("\n🎉 Training completed successfully!")
    print("Next step: Convert model to TensorFlow.js format")