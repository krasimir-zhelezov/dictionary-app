// Signs Android release builds with your own key instead of the public debug key.
//
// The key details are read from Gradle properties, normally ~/.gradle/gradle.properties
// (never commit them):
//   DICTIONARY_UPLOAD_STORE_FILE=/absolute/path/to/dictionary-release.jks
//   DICTIONARY_UPLOAD_KEY_ALIAS=dictionary
//   DICTIONARY_UPLOAD_STORE_PASSWORD=...
//   DICTIONARY_UPLOAD_KEY_PASSWORD=...
//
// Without them, release builds stop with an error instead of silently using the debug key.
const { withAppBuildGradle } = require('expo/config-plugins');

const RELEASE_SIGNING = `
        release {
            if (project.hasProperty('DICTIONARY_UPLOAD_STORE_FILE')) {
                storeFile file(DICTIONARY_UPLOAD_STORE_FILE)
                storePassword DICTIONARY_UPLOAD_STORE_PASSWORD
                keyAlias DICTIONARY_UPLOAD_KEY_ALIAS
                keyPassword DICTIONARY_UPLOAD_KEY_PASSWORD
            }
        }`;

const GUARD = `
// Added by plugins/withReleaseSigning.js
gradle.taskGraph.whenReady { graph ->
    if (graph.allTasks.any { it.name.toLowerCase().contains('release') } && !project.hasProperty('DICTIONARY_UPLOAD_STORE_FILE')) {
        throw new GradleException('Release signing key missing. Set DICTIONARY_UPLOAD_* in ~/.gradle/gradle.properties (see plugins/withReleaseSigning.js).')
    }
}
`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let gradle = cfg.modResults.contents;
    if (gradle.includes('DICTIONARY_UPLOAD_STORE_FILE')) return cfg;

    const signingStart = gradle.indexOf('signingConfigs {');
    if (signingStart === -1) throw new Error('withReleaseSigning: signingConfigs block not found');
    const insertAt = signingStart + 'signingConfigs {'.length;
    gradle = gradle.slice(0, insertAt) + RELEASE_SIGNING + gradle.slice(insertAt);

    // In buildTypes.release, swap the debug signing config for the release one.
    const releaseType = gradle.indexOf('release {', gradle.indexOf('buildTypes {'));
    const debugSigning = gradle.indexOf('signingConfig signingConfigs.debug', releaseType);
    if (releaseType === -1 || debugSigning === -1) throw new Error('withReleaseSigning: release buildType not found');
    gradle =
      gradle.slice(0, debugSigning) +
      'signingConfig signingConfigs.release' +
      gradle.slice(debugSigning + 'signingConfig signingConfigs.debug'.length);

    cfg.modResults.contents = gradle + GUARD;
    return cfg;
  });
};
