// PC Bridge-owned Windows lifetime supervisor. This is not a sandbox.
using System;
using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
internal static class Program {
    [StructLayout(LayoutKind.Sequential)] struct Limits {
        public long UserProcessTime, UserJobTime;
        public uint Flags;
        public UIntPtr MinWorkingSet, MaxWorkingSet;
        public uint ActiveProcessLimit;
        public UIntPtr Affinity;
        public uint PriorityClass, SchedulingClass;
    }
    [StructLayout(LayoutKind.Sequential)] struct Io {
        public ulong ReadOps, WriteOps, OtherOps, ReadBytes, WriteBytes, OtherBytes;
    }
    [StructLayout(LayoutKind.Sequential)] struct Extended {
        public Limits Basic;
        public Io Accounting;
        public UIntPtr ProcessMemory, JobMemory, PeakProcessMemory, PeakJobMemory;
    }
    [DllImport("kernel32.dll", SetLastError=true)] static extern IntPtr CreateJobObject(IntPtr attributes, IntPtr name);
    [DllImport("kernel32.dll", SetLastError=true)] static extern bool SetInformationJobObject(IntPtr job, int kind, ref Extended limits, uint size);
    [DllImport("kernel32.dll", SetLastError=true)] static extern bool AssignProcessToJobObject(IntPtr job, IntPtr process);
    [StructLayout(LayoutKind.Sequential)] struct Accounting {
        public long UserTime, KernelTime, PeriodUserTime, PeriodKernelTime;
        public uint PageFaults, Processes, ActiveProcesses, TerminatedProcesses;
    }
    [DllImport("kernel32.dll", SetLastError=true)] static extern bool QueryInformationJobObject(IntPtr job, int kind, out Accounting data, uint size, IntPtr returned);
    [DllImport("kernel32.dll", SetLastError=true)] static extern bool CloseHandle(IntPtr handle);
    static string Quote(string arg) {
        var b = new StringBuilder("\"");
        int slash = 0;
        foreach (char c in arg) {
            if (c == '\\') { slash++; continue; }
            if (c == '"') b.Append('\\', slash + 1);
            b.Append('\\', slash).Append(c);
            slash = 0;
        }
        return b.Append('\\', slash * 2).Append('"').ToString();
    }
    static int Main(string[] args) {
        if (args.Length < 2 || !Path.IsPathRooted(args[0]) ||
            !Allowed(args[0])) return 120;
        IntPtr job = CreateJobObject(IntPtr.Zero, IntPtr.Zero);
        if (job == IntPtr.Zero) return 121;
        var limits = new Extended();
        limits.Basic.Flags = 0x2000; // KILL_ON_JOB_CLOSE; no breakaway.
        if (!SetInformationJobObject(job, 9, ref limits, (uint)Marshal.SizeOf(limits)) ||
            !AssignProcessToJobObject(job, Process.GetCurrentProcess().Handle)) {
            int error = Marshal.GetLastWin32Error();
            CloseHandle(job);
            Console.Error.WriteLine("Could not establish Windows task lifetime boundary: " + error);
            return 121;
        }
        // Keep the sole job handle open for this process lifetime. Closing it kills
        // descendants even if the bridge disappears; no child inherits the handle.
        Task.Factory.StartNew(() => {
            try { Console.OpenStandardInput().ReadByte(); } catch (IOException) {}
            Environment.Exit(125);
        }, TaskCreationOptions.LongRunning);
        try {
            string command = "";
            if (string.Equals(Path.GetFileName(args[0]), "cmd.exe", StringComparison.OrdinalIgnoreCase)) {
                if (args.Length != 5 || args[1] != "/d" || args[2] != "/s" || args[3] != "/c") return 120;
                // /s /c strips the single outer quote pair, leaving the existing
                // owner-authorized command untouched. CMD does not use CRT quoting.
                command = "/d /s /c \""+args[4]+"\"";
            } else {
                for (int i = 1; i < args.Length; i++) command += (i == 1 ? "" : " ") + Quote(args[i]);
            }
            var info = new ProcessStartInfo(args[0], command) {
                WorkingDirectory = Environment.CurrentDirectory, UseShellExecute = false,
                CreateNoWindow = true, RedirectStandardInput = true,
                RedirectStandardOutput = true, RedirectStandardError = true
            };
            int exitCode;
            using (var p = Process.Start(info)) {
                Console.Out.WriteLine("PCBRIDGE_PID:" + p.Id);
                Console.Out.Flush();
                p.StandardInput.Close();
                var output = p.StandardOutput.BaseStream.CopyToAsync(Console.OpenStandardOutput());
                var error = p.StandardError.BaseStream.CopyToAsync(Console.OpenStandardError());
                p.WaitForExit();
                if (!Task.WaitAll(new[] { output, error }, 2000)) {
                    Console.Error.WriteLine("Task exited but its output pipes stayed open; stopping remaining processes.");
                    return 124;
                }
                exitCode = p.ExitCode;
            }
            // A terminated process can briefly remain in the accounting while
            // its handles are closed. Never report success with a live descendant.
            for (int attempt = 0; attempt < 40; attempt++) {
                Accounting accounting;
                if (!QueryInformationJobObject(job, 1, out accounting, (uint)Marshal.SizeOf(typeof(Accounting)), IntPtr.Zero)) break;
                if (accounting.ActiveProcesses == 1) return exitCode;
                System.Threading.Thread.Sleep(25);
            }
            Console.Error.WriteLine("Task did not leave an empty process family; stopping remaining processes.");
            return 124;
        } catch (Exception e) {
            Console.Error.WriteLine("Could not run the approved Windows task: " + e.GetType().Name);
            return 122;
        }
    }
    static bool Allowed(string executable) {
        string full = Path.GetFullPath(executable);
        string system = Environment.SystemDirectory;
        if (string.Equals(full, Path.Combine(system,"cmd.exe"), StringComparison.OrdinalIgnoreCase) ||
            string.Equals(full, Path.Combine(system,@"WindowsPowerShell\v1.0\powershell.exe"), StringComparison.OrdinalIgnoreCase)) return true;
        return new[] {"node.exe","electron.exe","PC Bridge.exe"}.ContainsIgnoreCase(Path.GetFileName(full));
    }
    static bool ContainsIgnoreCase(this string[] values, string value) {
        foreach (string s in values) if (string.Equals(s, value, StringComparison.OrdinalIgnoreCase)) return true;
        return false;
    }
}
