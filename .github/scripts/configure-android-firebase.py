from pathlib import Path
import re

root = Path("android")
root_gradle = root / "build.gradle"
app_gradle = root / "app" / "build.gradle"
service_json = Path("google-services.json")
if not root_gradle.exists() or not app_gradle.exists():
    raise SystemExit("Capacitor Android Gradle files were not generated.")
if not service_json.exists():
    raise SystemExit("google-services.json is missing from repository root.")
(root / "app" / "google-services.json").write_text(service_json.read_text(encoding="utf-8"), encoding="utf-8")

root_text = root_gradle.read_text(encoding="utf-8")
classpath = "classpath 'com.google.gms:google-services:4.6.0'"
if "com.google.gms:google-services" in root_text:
    root_text = re.sub(r"classpath ['\\"]com\\.google\\.gms:google-services:[^'\\"]+['\\"]", classpath, root_text)
else:
    marker = "dependencies {"
    if marker not in root_text:
        raise SystemExit("Could not locate root Gradle buildscript dependencies block.")
    root_text = root_text.replace(marker, marker + "\\n        " + classpath, 1)
root_gradle.write_text(root_text, encoding="utf-8")

app_text = app_gradle.read_text(encoding="utf-8")
app_text = app_text.replace('applicationId "com.getcapacitor.app"', 'applicationId "com.jpsigma.ai"')
app_text = app_text.replace('namespace = "com.getcapacitor.myapp"', 'namespace = "com.jpsigma.ai"')
if "com.google.gms.google-services" not in app_text:
    app_text += "\\napply plugin: 'com.google.gms.google-services'\\n"
if "firebase-bom" not in app_text:
    app_text += """
\\ndependencies {
    implementation platform('com.google.firebase:firebase-bom:35.2.0')
    implementation 'com.google.firebase:firebase-auth'
    implementation 'com.google.firebase:firebase-firestore'
}
"""
app_gradle.write_text(app_text, encoding="utf-8")
print("Configured Google Services Gradle plugin 4.6.0, Firebase Auth, Firestore and app google-services.json.")
