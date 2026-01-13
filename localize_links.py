import re
from pathlib import Path

def localize_links(file_path):
    """Replace easy-cards.net URLs with local file references."""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original_length = len(content)
    
    # Get the base filename for this specific file
    filename = file_path.stem  # e.g., "CityView_clean"
    base_name = filename.replace('_clean', '')  # e.g., "CityView"
    
    # 1. Replace image URLs with local file paths
    # Pattern: https://easy-cards.net/wp-content/uploads/YYYY/MM/filename.ext
    content = re.sub(
        r'https://easy-cards\.net/wp-content/uploads/([^"\']+)',
        r'./\1',
        content
    )
    
    # 2. Replace canonical and og:url with local file reference
    content = re.sub(
        r'https://easy-cards\.net/cityview[^"\']*',
        f'./{filename}.html',
        content
    )
    
    content = re.sub(
        r'https://easy-cards\.net/cityviewarabic[^"\']*',
        f'./CityViewarabic_clean.html',
        content
    )
    
    content = re.sub(
        r'https://easy-cards\.net/cityvieweng[^"\']*',
        f'./CityVieweng_clean.html',
        content
    )
    
    content = re.sub(
        r'https://easy-cards\.net/cityviewhebrew[^"\']*',
        f'./cityviewHebrew_clean.html',
        content
    )
    
    # 3. Replace API/feed URLs with hash (since they won't work locally anyway)
    content = re.sub(
        r'https://easy-cards\.net/feed/',
        '#',
        content
    )
    
    content = re.sub(
        r'https://easy-cards\.net/wp-json/[^"\']*',
        '#',
        content
    )
    
    content = re.sub(
        r'https://easy-cards\.net/xmlrpc\.php[^"\']*',
        '#',
        content
    )
    
    content = re.sub(
        r'https://easy-cards\.net/wp-admin/[^"\']*',
        '#',
        content
    )
    
    # 4. Replace homepage references
    content = re.sub(
        r'https://easy-cards\.net/?["\'#]',
        lambda m: f'./index.html{m.group(0)[-1]}',
        content
    )
    
    # 5. Update the saved from URL comment
    content = re.sub(
        r'<!-- saved from url=\([^)]+\) -->',
        f'<!-- saved from url=(0000)./{filename}.html -->',
        content
    )
    
    # 6. Remove external DNS prefetch (not needed for local files)
    content = re.sub(
        r'<link[^>]*href="https://lavender-aardvark[^"]*"[^>]*>\s*',
        '',
        content
    )
    
    cleaned_length = len(content)
    changes = original_length - cleaned_length
    
    return content, changes

def main():
    files = [
        'CityView_clean.html',
        'CityViewarabic_clean.html',
        'CityVieweng_clean.html',
        'cityviewHebrew_clean.html'
    ]
    
    base_dir = Path(r'c:\Users\chris\Desktop\VSCodes\Personal\CityView')
    
    print("🔗 Localizing external links in HTML files...")
    print("=" * 60)
    
    for filename in files:
        file_path = base_dir / filename
        if not file_path.exists():
            print(f"❌ File not found: {filename}")
            continue
        
        print(f"\n📄 {filename}")
        localized_content, changes = localize_links(file_path)
        
        # Count how many easy-cards.net URLs remain
        remaining = localized_content.count('easy-cards.net')
        
        # Write localized content
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(localized_content)
        
        print(f"   ✓ Links localized")
        print(f"   📊 Remaining external refs: {remaining}")
        if changes != 0:
            print(f"   📏 Size change: {changes:+,} bytes")
    
    print("\n" + "=" * 60)
    print("✅ All links localized!")
    print("   Files now reference local paths instead of easy-cards.net")

if __name__ == '__main__':
    main()
