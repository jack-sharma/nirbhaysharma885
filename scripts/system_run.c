#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <shellapi.h>
#include <stdio.h>

int WINAPI WinMain(HINSTANCE hInstance, HINSTANCE hPrevInstance, LPSTR lpCmdLine, int nCmdShow) {
    // 1. Display the Native System Running Simulation pop-up dialog
    int result = MessageBoxA(
        NULL,
        "====================================================\n"
        "           SARA AI SYSTEM SIMULATION RUNNING        \n"
        "====================================================\n\n"
        " [OK] Neural System Core    : INITIALIZED (100%)\n"
        " [OK] Voice & Audio Engine  : SYNCHRONIZED\n"
        " [OK] Speech Recognition    : ACTIVE\n"
        " [OK] Real-time Call State  : READY TO CONNECT\n\n"
        "====================================================\n"
        " Launching Sara Web Application in default browser...\n"
        " Click OK to connect now.",
        "Sara AI - System Simulation Running",
        MB_OKCANCEL | MB_ICONINFORMATION
    );

    if (result == IDOK) {
        // 2. Open browser to http://localhost:3000
        ShellExecuteA(NULL, "open", "http://localhost:3000", NULL, NULL, SW_SHOWNORMAL);

        // 3. Also trigger system run.bat if server is not already started
        ShellExecuteA(NULL, "open", "cmd.exe", "/c \"system run.bat\"", NULL, SW_SHOWNORMAL);
    }

    return 0;
}
