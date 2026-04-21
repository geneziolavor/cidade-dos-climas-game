import zipfile
import os

zip_path = r'C:\Users\genez\jogojavascritp\public\assets\pixel_adventure_1.zip'
extract_path = r'C:\Users\genez\jogojavascritp\public\assets\pixel_adventure'

if os.path.exists(zip_path):
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(extract_path)
    print("Extracted successfully!")
else:
    print("Zip file not found.")
