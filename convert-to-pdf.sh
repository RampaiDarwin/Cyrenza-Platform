#!/bin/bash

# PDF Conversion Script for Cyrenza Demo Documents
# This script helps convert text files to PDFs using various methods

echo "🔄 Converting Cyrenza Demo Documents to PDF..."
echo "📁 Source: /public/documents/demo/"
echo ""

# Check if pandoc is installed (recommended method)
if command -v pandoc &> /dev/null; then
    echo "✅ Pandoc found - using pandoc for conversion"
    cd public/documents/demo/
    
    for file in *.txt; do
        if [ -f "$file" ]; then
            filename=$(basename "$file" .txt)
            echo "📄 Converting: $filename.txt → $filename.pdf"
            pandoc "$file" -o "$filename.pdf" --pdf-engine=wkhtmltopdf
        fi
    done
    
elif command -v wkhtmltopdf &> /dev/null; then
    echo "✅ wkhtmltopdf found - using direct conversion"
    cd public/documents/demo/
    
    for file in *.txt; do
        if [ -f "$file" ]; then
            filename=$(basename "$file" .txt)
            echo "📄 Converting: $filename.txt → $filename.pdf"
            # Convert text to HTML first, then to PDF
            echo "<pre>$(cat "$file")</pre>" | wkhtmltopdf - "$filename.pdf"
        fi
    done
    
else
    echo "⚠️  No PDF conversion tools found."
    echo ""
    echo "📋 Manual Conversion Options:"
    echo ""
    echo "1. 🖥️  ONLINE CONVERTERS (Easiest):"
    echo "   • https://smallpdf.com/txt-to-pdf"
    echo "   • https://www.ilovepdf.com/txt_to_pdf"
    echo "   • https://convertio.co/txt-pdf/"
    echo ""
    echo "2. 🛠️  INSTALL CONVERSION TOOLS:"
    echo "   macOS: brew install pandoc wkhtmltopdf"
    echo "   Ubuntu: sudo apt install pandoc wkhtmltopdf"
    echo "   Windows: Download from pandoc.org and wkhtmltopdf.org"
    echo ""
    echo "3. 🖨️  PRINT TO PDF:"
    echo "   • Open each .txt file in any text editor"
    echo "   • Print → Save as PDF"
    echo ""
    echo "4. 📱 GOOGLE DOCS METHOD:"
    echo "   • Upload .txt files to Google Drive"
    echo "   • Open with Google Docs"
    echo "   • File → Download → PDF"
fi

echo ""
echo "📋 Files ready for conversion:"
ls -la public/documents/demo/*.txt

echo ""
echo "🎯 Target PDF filenames:"
echo "• Business_Quarterly_Executive_Summary_Q3_2025.pdf"
echo "• Business_Client_Invoice_02947_2025-09-12.pdf"
echo "• Consulting_Workshop_Outputs_2025-08-26_AcmeStrategy.pdf"
echo "• Consulting_Client_Presentation_Competitive_Assessment_Q3_2025.pdf"
echo "• Finance_Annual_Report_Segment_Financials_2024_excerpt.pdf"
echo "• Insurance_Claim_Form_2025-06-14_Claim_45721.pdf"
echo "• Legal_NDA_Client_Acme_Novatech_2025-03-10.pdf"
echo "• RE_Lease_Agreement_Office_Unit_412_2023-11-01.pdf"

echo ""
echo "✨ After conversion, your SidePeek will be able to load these demo documents!"
