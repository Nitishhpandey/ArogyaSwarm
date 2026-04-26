import bcrypt

stored_hash = "$2b$12$RJeq1QqljMruBE7R/3KuqepCaMRI6cyOnmCq8yqGyF7kogqRP/qze"
password = "Pass1234"

password_bytes = password.encode('utf-8')
hashed_bytes = stored_hash.encode('utf-8')

if bcrypt.checkpw(password_bytes, hashed_bytes):
    print("Verification SUCCESS")
else:
    print("Verification FAILED")
