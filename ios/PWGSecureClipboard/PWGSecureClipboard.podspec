# App-local native module (not published). Referenced from ios/Podfile.
Pod::Spec.new do |s|
  s.name         = 'PWGSecureClipboard'
  s.version      = '1.0.0'
  s.summary      = 'Local-only, expiring pasteboard writes for PWGenrator.'
  s.homepage     = 'https://github.com/RajeebLochan/PWGenrator'
  s.license      = { :type => 'MIT' }
  s.authors      = 'PWGenrator'
  s.platforms    = { :ios => min_ios_version_supported }
  s.source       = { :path => '.' }
  s.source_files = '*.{h,m}'
  s.dependency 'React-Core'
end
