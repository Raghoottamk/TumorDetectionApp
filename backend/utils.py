import os
import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.image import load_img, img_to_array
from config import Config
import traceback

# Class labels
CLASS_LABELS = ['pituitary', 'notumor', 'meningioma', 'glioma']
IMAGE_SIZE = 224

# --- Robust Model Loader ---
def load_brain_tumor_model(model_path):
    model = None
    try:
        # Try loading normally (for .keras or .h5)
        model = keras.models.load_model(model_path)
        print(f"✅ Model loaded successfully from: {model_path}")
        return model
    except Exception as e:
        print("⚠️ Standard load_model() failed — attempting safe rebuild and weight restore.")
        traceback.print_exc()

        try:
            # --- Rebuild architecture manually ---
            base_model = keras.applications.VGG16(
                include_top=False, weights=None, input_shape=(224, 224, 3)
            )
            x = keras.layers.Flatten()(base_model.output)
            x = keras.layers.Dense(256, activation='relu')(x)
            x = keras.layers.Dropout(0.5)(x)
            output = keras.layers.Dense(len(CLASS_LABELS), activation='softmax')(x)
            model = keras.Model(inputs=base_model.input, outputs=output)

            # Load weights (works for .h5 or .keras if they contain only weights)
            model.load_weights(model_path)
            print(f"✅ Model architecture rebuilt and weights loaded from: {model_path}")
            return model
        except Exception as e2:
            print("❌ Failed to rebuild or load weights:")
            traceback.print_exc()
            return None

# --- Load model once ---
model = load_brain_tumor_model(Config.MODEL_PATH)

# --- Prediction Function ---
def predict_tumor(image_path):
    if model is None:
        raise RuntimeError("Model is not loaded. Please check model path or format.")

    try:
        img = load_img(image_path, target_size=(IMAGE_SIZE, IMAGE_SIZE))
        img_array = img_to_array(img) / 255.0
        img_array = np.expand_dims(img_array, axis=0)

        predictions = model.predict(img_array)
        predicted_class_index = np.argmax(predictions, axis=1)[0]
        confidence_score = float(np.max(predictions, axis=1)[0])
        predicted_label = CLASS_LABELS[predicted_class_index]

        if predicted_label == 'notumor':
            result_text = "No Tumor Detected"
        else:
            result_text = f"Tumor Detected: {predicted_label.capitalize()}"

        return result_text, confidence_score

    except Exception as e:
        print(f"❌ Error during prediction: {e}")
        traceback.print_exc()
        return "Error", 0.0

# cell 1
# # # Load VGG16 model (pre-trained on ImageNet)
# # vgg = VGG16(input_shape=(224, 224, 3), include_top=False, weights='imagenet')

# # # Freeze the convolutional layers
# # for layer in vgg.layers:
# #     layer.trainable = False

# # # Build the model
# # model = Sequential([
# #     vgg,
# #     Flatten(),
# #     Dense(256, activation='relu'),
# #     Dropout(0.5),
# #     Dense(num_classes, activation='softmax')
# # ])

# # model.summary()

# cell 2
# # Compile the model
# model.compile(
#     optimizer=Adam(learning_rate=0.0001),
#     loss='categorical_crossentropy',
#     metrics=['accuracy']
# )

# cell 3
# from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint

# # 1. EarlyStopping callback
# # This will monitor the 'val_loss' (validation loss)
# # 'patience=5' means it will wait 5 epochs for the loss to improve. If it doesn't, training stops.
# # 'restore_best_weights=True' means the model will be restored to the weights from the epoch with the best val_loss.
# early_stopping = EarlyStopping(
#     monitor='val_loss',
#     patience=5,
#     verbose=1,
#     restore_best_weights=True
# )

# # 2. ModelCheckpoint callback (Optional but highly recommended)
# # This saves the best model weights to your Google Drive.
# # If Colab disconnects, you won't lose your best model.
# # It uses the 'base_path' variable you defined in Cell 6.
# checkpoint_path = os.path.join(base_path, "best_tumor_model.h5")
# model_checkpoint = ModelCheckpoint(
#     filepath=checkpoint_path,
#     monitor='val_loss',
#     save_best_only=True,
#     verbose=1
# )

# # We will use a high number of epochs, but EarlyStopping will find the optimal number for us.
# epochs = 50

# print(f"Callbacks defined. Best model will be saved to: {checkpoint_path}")

# cell 4
# # history = model.fit(
# #     train_gen,
# #     validation_data=val_gen,
# #     epochs=30,
# #     verbose=1
# # )

# # Train the model using train_gen and val_gen
# # We pass the callbacks to the 'callbacks' argument
# history = model.fit(
#     train_gen,
#     validation_data=val_gen,
#     epochs=epochs,  # Set to a high number (50)
#     verbose=1,
#     callbacks=[early_stopping, model_checkpoint] # Add the callbacks here
# )


# give code to replace this 
# some thing like this
# from tensorflow import keras
# from tensorflow.keras import layers

# # Load VGG16 as base model
# vgg = keras.applications.VGG16(
#     include_top=False,
#     weights='imagenet',
#     input_shape=(224, 224, 3)
# )

# # Freeze base model layers
# for layer in vgg.layers:
#     layer.trainable = False

# # Build new model cleanly using Functional API
# inputs = keras.Input(shape=(224, 224, 3))
# x = vgg(inputs, training=False)  # <-- make sure we call vgg as a function
# x = layers.Flatten()(x)
# x = layers.Dense(256, activation='relu')(x)
# x = layers.Dropout(0.5)(x)
# outputs = layers.Dense(num_classes, activation='softmax')(x)

# model = keras.Model(inputs, outputs, name="brain_tumor_vgg16_model")

# # Compile
# model.compile(
#     optimizer='adam',
#     loss='categorical_crossentropy',
#     metrics=['accuracy']
# )