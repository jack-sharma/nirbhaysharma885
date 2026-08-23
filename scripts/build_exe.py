import struct
import os

def create_system_run_exe(output_path="system run.exe"):
    # Target: 32-bit Windows GUI PE Executable
    image_base = 0x00400000
    sec_rva = 0x1000
    
    title_str = b"Sara System Running Simulation\x00"
    msg_str = (
        b"====================================================\n"
        b"           SARA AI SYSTEM SIMULATION RUNNING        \n"
        b"====================================================\n\n"
        b" [OK] Neural System Core    : INITIALIZED (100%)\n"
        b" [OK] Voice & Audio Engine  : SYNCHRONIZED\n"
        b" [OK] Speech Recognition    : ACTIVE\n"
        b" [OK] Real-time Call State  : READY TO CONNECT\n\n"
        b"====================================================\n"
        b" Opening Sara Application in default web browser...\n"
        b" Click OK to proceed.\x00"
    )
    url_str = b"http://localhost:3000\x00"
    op_str = b"open\x00"
    bat_str = b"system run.bat\x00"
    
    user32_dll = b"user32.dll\x00"
    shell32_dll = b"shell32.dll\x00"
    kernel32_dll = b"kernel32.dll\x00"
    
    msgbox_name = b"\x00\x00MessageBoxA\x00"
    shellexec_name = b"\x00\x00ShellExecuteA\x00"
    exitproc_name = b"\x00\x00ExitProcess\x00"
    winexec_name = b"\x00\x00WinExec\x00"
    
    str_offset = 0x80
    
    title_offset = str_offset
    msg_offset = title_offset + len(title_str)
    url_offset = msg_offset + len(msg_str)
    op_offset = url_offset + len(url_str)
    bat_offset = op_offset + len(op_str)
    
    dll_offset = (bat_offset + len(bat_str) + 3) & ~3
    user32_dll_offset = dll_offset
    shell32_dll_offset = user32_dll_offset + len(user32_dll)
    kernel32_dll_offset = shell32_dll_offset + len(shell32_dll)
    
    hint_offset = (kernel32_dll_offset + len(kernel32_dll) + 3) & ~3
    msgbox_hint_offset = hint_offset
    shellexec_hint_offset = msgbox_hint_offset + len(msgbox_name)
    if len(msgbox_name) % 2 != 0: shellexec_hint_offset += 1
    
    winexec_hint_offset = shellexec_hint_offset + len(shellexec_name)
    if len(shellexec_name) % 2 != 0: winexec_hint_offset += 1
    
    exitproc_hint_offset = winexec_hint_offset + len(winexec_name)
    if len(winexec_name) % 2 != 0: exitproc_hint_offset += 1
    
    iat_offset = (exitproc_hint_offset + len(exitproc_name) + 7) & ~3
    
    user32_iat = iat_offset
    shell32_iat = user32_iat + 8  # 1 entry + null
    kernel32_iat = shell32_iat + 8 # 2 entries + null
    iat_end = kernel32_iat + 12
    
    ilt_offset = iat_end
    user32_ilt = ilt_offset
    shell32_ilt = user32_ilt + 8
    kernel32_ilt = shell32_ilt + 8
    ilt_end = kernel32_ilt + 12
    
    idt_offset = ilt_end
    
    def rva(offset):
        return sec_rva + offset
    
    def va(offset):
        return image_base + sec_rva + offset
    
    code = bytearray()
    
    # 1. MessageBoxA(0, msg_va, title_va, MB_OK | MB_ICONINFORMATION = 0x40)
    code += b"\x6A\x40"
    code += b"\x68" + struct.pack("<I", va(title_offset))
    code += b"\x68" + struct.pack("<I", va(msg_offset))
    code += b"\x6A\x00"
    code += b"\xFF\x15" + struct.pack("<I", va(user32_iat))
    
    # 2. ShellExecuteA(NULL, "open", "http://localhost:3000", NULL, NULL, SW_SHOWNORMAL=1)
    code += b"\x6A\x01"
    code += b"\x6A\x00"
    code += b"\x6A\x00"
    code += b"\x68" + struct.pack("<I", va(url_offset))
    code += b"\x68" + struct.pack("<I", va(op_offset))
    code += b"\x6A\x00"
    code += b"\xFF\x15" + struct.pack("<I", va(shell32_iat))
    
    # 3. ExitProcess(0)
    code += b"\x6A\x00"
    code += b"\xFF\x15" + struct.pack("<I", va(kernel32_iat + 4))
    
    text_data = bytearray(0x600)
    text_data[0:len(code)] = code
    
    text_data[title_offset:title_offset+len(title_str)] = title_str
    text_data[msg_offset:msg_offset+len(msg_str)] = msg_str
    text_data[url_offset:url_offset+len(url_str)] = url_str
    text_data[op_offset:op_offset+len(op_str)] = op_str
    text_data[bat_offset:bat_offset+len(bat_str)] = bat_str
    
    text_data[user32_dll_offset:user32_dll_offset+len(user32_dll)] = user32_dll
    text_data[shell32_dll_offset:shell32_dll_offset+len(shell32_dll)] = shell32_dll
    text_data[kernel32_dll_offset:kernel32_dll_offset+len(kernel32_dll)] = kernel32_dll
    
    text_data[msgbox_hint_offset:msgbox_hint_offset+len(msgbox_name)] = msgbox_name
    text_data[shellexec_hint_offset:shellexec_hint_offset+len(shellexec_name)] = shellexec_name
    text_data[winexec_hint_offset:winexec_hint_offset+len(winexec_name)] = winexec_name
    text_data[exitproc_hint_offset:exitproc_hint_offset+len(exitproc_name)] = exitproc_name
    
    struct.pack_into("<I", text_data, user32_iat, rva(msgbox_hint_offset))
    struct.pack_into("<I", text_data, user32_iat + 4, 0)
    struct.pack_into("<I", text_data, user32_ilt, rva(msgbox_hint_offset))
    struct.pack_into("<I", text_data, user32_ilt + 4, 0)
    
    struct.pack_into("<I", text_data, shell32_iat, rva(shellexec_hint_offset))
    struct.pack_into("<I", text_data, shell32_iat + 4, 0)
    struct.pack_into("<I", text_data, shell32_ilt, rva(shellexec_hint_offset))
    struct.pack_into("<I", text_data, shell32_ilt + 4, 0)
    
    struct.pack_into("<I", text_data, kernel32_iat, rva(winexec_hint_offset))
    struct.pack_into("<I", text_data, kernel32_iat + 4, rva(exitproc_hint_offset))
    struct.pack_into("<I", text_data, kernel32_iat + 8, 0)
    struct.pack_into("<I", text_data, kernel32_ilt, rva(winexec_hint_offset))
    struct.pack_into("<I", text_data, kernel32_ilt + 4, rva(exitproc_hint_offset))
    struct.pack_into("<I", text_data, kernel32_ilt + 8, 0)
    
    struct.pack_into("<IIIII", text_data, idt_offset,
                     rva(user32_ilt), 0, 0, rva(user32_dll_offset), rva(user32_iat))
    struct.pack_into("<IIIII", text_data, idt_offset + 20,
                     rva(shell32_ilt), 0, 0, rva(shell32_dll_offset), rva(shell32_iat))
    struct.pack_into("<IIIII", text_data, idt_offset + 40,
                     rva(kernel32_ilt), 0, 0, rva(kernel32_dll_offset), rva(kernel32_iat))
    
    dos_header = bytearray(0x80)
    dos_header[0:2] = b"MZ"
    struct.pack_into("<H", dos_header, 0x3C, 0x80)
    
    pe_header = bytearray()
    pe_header += b"PE\x00\x00"
    
    machine = 0x014C
    num_sections = 1
    time_stamp = 0x66B00000
    ptr_symbol_table = 0
    num_symbols = 0
    size_opt_header = 224
    characteristics = 0x0102
    pe_header += struct.pack("<HHIIIHH", machine, num_sections, time_stamp, ptr_symbol_table, num_symbols, size_opt_header, characteristics)
    
    magic = 0x010B
    major_linker = 6
    minor_linker = 0
    size_of_code = 0x600
    size_init_data = 0
    size_uninit_data = 0
    entry_point_rva = sec_rva
    base_of_code = sec_rva
    base_of_data = sec_rva
    
    image_base_val = image_base
    section_alignment = sec_rva
    file_alignment = 0x200
    major_os_ver = 4
    minor_os_ver = 0
    major_img_ver = 1
    minor_img_ver = 0
    major_sub_ver = 4
    minor_sub_ver = 0
    win32_ver_val = 0
    size_of_image = 0x2000
    size_of_headers = 0x200
    checksum = 0
    subsystem = 2 # IMAGE_SUBSYSTEM_WINDOWS_GUI
    dll_characteristics = 0
    size_stack_reserve = 0x100000
    size_stack_commit = 0x1000
    size_heap_reserve = 0x100000
    size_heap_commit = 0x1000
    loader_flags = 0
    num_rva_and_sizes = 16
    
    opt_header = struct.pack(
        "<HBBIIIIIIIIIHHHHHHIIIIHHIIIIII",
        magic, major_linker, minor_linker, size_of_code, size_init_data, size_uninit_data,
        entry_point_rva, base_of_code, base_of_data,
        image_base_val, section_alignment, file_alignment,
        major_os_ver, minor_os_ver, major_img_ver, minor_img_ver, major_sub_ver, minor_sub_ver,
        win32_ver_val, size_of_image, size_of_headers, checksum, subsystem, dll_characteristics,
        size_stack_reserve, size_stack_commit, size_heap_reserve, size_heap_commit, loader_flags, num_rva_and_sizes
    )
    
    data_dirs = bytearray(16 * 8)
    struct.pack_into("<II", data_dirs, 1 * 8, rva(idt_offset), 80)
    struct.pack_into("<II", data_dirs, 12 * 8, rva(iat_offset), iat_end - iat_offset)
    
    opt_header += data_dirs
    
    sec_name = b".text\x00\x00\x00"
    sec_virt_size = 0x600
    sec_virt_addr = sec_rva
    sec_raw_size = 0x600
    sec_raw_ptr = 0x200
    sec_relocs = 0
    sec_lineno = 0
    sec_num_relocs = 0
    sec_num_lineno = 0
    sec_flags = 0xE0000020
    
    sec_header = struct.pack(
        "<8sIIIIIIHHI",
        sec_name, sec_virt_size, sec_virt_addr, sec_raw_size, sec_raw_ptr,
        sec_relocs, sec_lineno, sec_num_relocs, sec_num_lineno, sec_flags
    )
    
    header_block = bytearray(0x200)
    offset = 0
    header_block[offset:offset+len(dos_header)] = dos_header
    offset = 0x80
    header_block[offset:offset+len(pe_header)] = pe_header
    offset += len(pe_header)
    header_block[offset:offset+len(opt_header)] = opt_header
    offset += len(opt_header)
    header_block[offset:offset+len(sec_header)] = sec_header
    
    with open(output_path, "wb") as f:
        f.write(header_block)
        f.write(text_data)
    
    print(f"Successfully generated: {output_path} ({len(header_block) + len(text_data)} bytes)")

if __name__ == "__main__":
    create_system_run_exe("system run.exe")
