import csv
import random
import pickle
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

# 1. Generate sample dataset
def generate_dataset(filename="dataset.csv", num_samples=1000):
    # Features: typingSpeed, pauseFrequency, appUsageTime
    # Output: stress level (low, medium, high)
    print(f"Generating {num_samples} samples into {filename}...")
    with open(filename, mode='w', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(["typingSpeed", "pauseFrequency", "appUsageTime", "stressLevel"])
        
        for _ in range(num_samples):
            # Generate somewhat correlated synthetic data
            stress_level = random.choice(["low", "medium", "high"])
            
            if stress_level == "low":
                typingSpeed = random.uniform(60, 100) # Fast
                pauseFrequency = random.uniform(1, 5) # Low pauses
                appUsageTime = random.uniform(30, 120) # Normal usage
            elif stress_level == "medium":
                typingSpeed = random.uniform(40, 70)
                pauseFrequency = random.uniform(4, 10)
                appUsageTime = random.uniform(100, 240)
            else: # high
                typingSpeed = random.uniform(10, 50) # Slow, erratic
                pauseFrequency = random.uniform(8, 20) # High pauses
                appUsageTime = random.uniform(200, 480) # Excessive usage
                
            writer.writerow([round(typingSpeed, 2), round(pauseFrequency, 2), round(appUsageTime, 2), stress_level])

# 2. Train and Evaluate
def train_model(dataset_filename="dataset.csv", model_filename="model.pkl"):
    X = []
    y = []
    
    print(f"Loading dataset from {dataset_filename}...")
    with open(dataset_filename, mode='r') as file:
        reader = csv.DictReader(file)
        for row in reader:
            X.append([float(row["typingSpeed"]), float(row["pauseFrequency"]), float(row["appUsageTime"])])
            y.append(row["stressLevel"])
            
    # Split into train and test sets
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Train the RandomForestClassifier
    print("Training RandomForestClassifier...")
    clf = RandomForestClassifier(n_estimators=100, random_state=42)
    clf.fit(X_train, y_train)
    
    # Evaluate
    y_pred = clf.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"Model trained successfully. Accuracy on test set: {acc * 100:.2f}%")
    
    # Save the model
    with open(model_filename, 'wb') as file:
        pickle.dump(clf, file)
    print(f"Model saved to {model_filename}")

if __name__ == "__main__":
    generate_dataset("dataset.csv", 1000)
    train_model("dataset.csv", "model.pkl")
