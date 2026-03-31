Add-Type -AssemblyName System.Drawing
try {
    $bmp = New-Object System.Drawing.Bitmap("c:\Users\ksree\.gemini\antigravity\scratch\TG gateway\TGBIE LOGO.jpg")
    for ($x = 0; $x -lt $bmp.Width; $x++) {
        for ($y = 0; $y -lt $bmp.Height; $y++) {
            $color = $bmp.GetPixel($x, $y)
            if ($color.R -lt 50 -and $color.G -lt 50 -and $color.B -lt 50) {
                $bmp.SetPixel($x, $y, [System.Drawing.Color]::White)
            }
        }
    }
    $bmp.Save("c:\Users\ksree\.gemini\antigravity\scratch\TG gateway\TGBIE_LOGO_WHITE.jpg", [System.Drawing.Imaging.ImageFormat]::Jpeg)
    $bmp.Dispose()
    Write-Output "Image Processed"
} catch {
    Write-Output "Error processing image: $_"
}
