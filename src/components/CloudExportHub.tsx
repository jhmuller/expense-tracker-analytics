'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Expense } from '@/lib/types';
import { 
  CloudService, 
  ExportTemplate, 
  CloudExport, 
  BackupSchedule,
  CLOUD_SERVICES, 
  EXPORT_TEMPLATES 
} from '@/lib/cloud-export-types';
import { 
  Cloud, 
  Share2, 
  Calendar, 
  History, 
  Mail, 
  Link2, 
  QrCode,
  Zap,
  TrendingUp,
  Users,
  Shield,
  Globe,
  Smartphone,
  ArrowRight,
  Check,
  AlertCircle,
  Loader,
  Eye,
  Download,
  ExternalLink,
  Settings,
  Plus,
  Filter
} from 'lucide-react';

interface CloudExportHubProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

type TabType = 'templates' | 'integrations' | 'history' | 'scheduling' | 'sharing';

export const CloudExportHub = ({ isOpen, onClose, expenses }: CloudExportHubProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('templates');
  const [cloudServices, setCloudServices] = useState<CloudService[]>(CLOUD_SERVICES);
  const [exports, setExports] = useState<CloudExport[]>([]);
  const [schedules] = useState<BackupSchedule[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<ExportTemplate | null>(null);

  // Simulate real-time export processing
  useEffect(() => {
    const interval = setInterval(() => {
      setExports(prev => prev.map(exp => {
        if (exp.status === 'processing' && exp.progress !== undefined) {
          const newProgress = Math.min(exp.progress + Math.random() * 15, 100);
          return {
            ...exp,
            progress: newProgress,
            status: newProgress >= 100 ? 'completed' : 'processing',
            completedAt: newProgress >= 100 ? new Date().toISOString() : undefined
          };
        }
        return exp;
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (!isOpen) return null;

  const handleStartExport = (template: ExportTemplate, destination: { type: 'email' | 'cloud' | 'link'; target: string }) => {
    const newExport: CloudExport = {
      id: `exp-${Date.now()}`,
      name: `${template.name} - ${new Date().toLocaleDateString()}`,
      template,
      status: 'processing',
      progress: 5,
      createdAt: new Date().toISOString(),
      destination,
      analytics: {
        views: 0,
        downloads: 0,
        accessLog: []
      }
    };

    setExports(prev => [newExport, ...prev]);

    // Simulate export completion
    setTimeout(() => {
      setActiveTab('history');
    }, 500);
  };

  const handleConnectService = (serviceId: string) => {
    setCloudServices(prev => prev.map(service => 
      service.id === serviceId 
        ? { ...service, connected: true, lastSync: new Date().toISOString() }
        : service
    ));
  };

  const tabs = [
    { id: 'templates', label: 'Export Templates', icon: Zap, count: EXPORT_TEMPLATES.length },
    { id: 'integrations', label: 'Integrations', icon: Cloud, count: cloudServices.filter(s => s.connected).length },
    { id: 'history', label: 'Export History', icon: History, count: exports.length },
    { id: 'scheduling', label: 'Auto Backup', icon: Calendar, count: schedules.filter(s => s.enabled).length },
    { id: 'sharing', label: 'Share & Collaborate', icon: Share2, count: exports.filter(e => e.shareLink).length }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black bg-opacity-50">
      <div className="flex h-full">
        {/* Slide-out Panel */}
        <div className="ml-auto w-full max-w-6xl bg-white shadow-2xl transform transition-transform">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <div className="flex items-center justify-between p-6">
              <div className="flex items-center gap-3">
                <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                  <Cloud className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">Cloud Export Hub</h2>
                  <p className="text-blue-100">Share, sync, and automate your expense data</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">
                  {expenses.length} records
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onClose}
                  className="border-white text-white hover:bg-white hover:text-purple-600"
                >
                  Close
                </Button>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="px-6 pb-2">
              <nav className="flex space-x-1">
                {tabs.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as TabType)}
                      className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                        activeTab === tab.id
                          ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                          : 'text-blue-100 hover:text-white hover:bg-white hover:bg-opacity-20'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {tab.label}
                      {tab.count > 0 && (
                        <span className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full">
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 h-[calc(100vh-200px)] overflow-y-auto">
            {activeTab === 'templates' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold">Export Templates</h3>
                    <p className="text-gray-600">Pre-built templates for common export scenarios</p>
                  </div>
                  <Button className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Create Custom Template
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {EXPORT_TEMPLATES.map(template => (
                    <Card key={template.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div className="text-3xl">{template.icon}</div>
                          <div className="flex gap-2">
                            {template.scheduling && (
                              <div className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">
                                Schedulable
                              </div>
                            )}
                            <div className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs">
                              {template.category}
                            </div>
                          </div>
                        </div>
                        <h4 className="font-semibold mb-2">{template.name}</h4>
                        <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => setSelectedTemplate(template)}
                            className="flex-1"
                          >
                            <ArrowRight className="h-4 w-4 mr-1" />
                            Export Now
                          </Button>
                          <Button size="sm" variant="outline">
                            <Calendar className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Quick Export Modal */}
                {selectedTemplate && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <Card className="w-full max-w-md mx-4">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <span className="text-2xl">{selectedTemplate.icon}</span>
                          Export {selectedTemplate.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm text-gray-600">{selectedTemplate.description}</p>
                        
                        <div className="space-y-3">
                          <h5 className="font-medium">Choose Export Destination:</h5>
                          
                          <Button
                            className="w-full flex items-center gap-2 justify-start"
                            onClick={() => handleStartExport(selectedTemplate, { type: 'email', target: 'your@email.com' })}
                          >
                            <Mail className="h-4 w-4" />
                            Email to Recipients
                          </Button>
                          
                          {cloudServices.filter(s => s.connected).map(service => (
                            <Button
                              key={service.id}
                              variant="outline"
                              className="w-full flex items-center gap-2 justify-start"
                              onClick={() => handleStartExport(selectedTemplate, { type: 'cloud', target: service.name })}
                            >
                              <span className="text-lg">{service.icon}</span>
                              Export to {service.name}
                            </Button>
                          ))}
                          
                          <Button
                            variant="outline"
                            className="w-full flex items-center gap-2 justify-start"
                            onClick={() => handleStartExport(selectedTemplate, { type: 'link', target: 'Shareable Link' })}
                          >
                            <Link2 className="h-4 w-4" />
                            Create Shareable Link
                          </Button>
                        </div>
                        
                        <div className="flex gap-2 pt-4">
                          <Button variant="outline" onClick={() => setSelectedTemplate(null)} className="flex-1">
                            Cancel
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'integrations' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold mb-2">Cloud Integrations</h3>
                  <p className="text-gray-600">Connect your favorite tools and services</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cloudServices.map(service => (
                    <Card key={service.id} className={`${service.connected ? 'border-green-200 bg-green-50' : ''}`}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="text-2xl">{service.icon}</div>
                            <div>
                              <h4 className="font-semibold">{service.name}</h4>
                              <div className="flex items-center gap-2 text-sm">
                                {service.connected ? (
                                  <>
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    <span className="text-green-600">Connected</span>
                                  </>
                                ) : (
                                  <>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                                    <span className="text-gray-500">Not connected</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          {service.connected ? (
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline">
                                <Settings className="h-4 w-4" />
                              </Button>
                              <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                                Active
                              </div>
                            </div>
                          ) : (
                            <Button size="sm" onClick={() => handleConnectService(service.id)}>
                              Connect
                            </Button>
                          )}
                        </div>

                        {service.connected && service.lastSync && (
                          <div className="text-xs text-gray-500 mb-3">
                            Last sync: {new Date(service.lastSync).toLocaleString()}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                          {service.features.map((feature, index) => (
                            <div
                              key={index}
                              className={`px-2 py-1 rounded-full text-xs ${
                                feature.enabled 
                                  ? 'bg-blue-100 text-blue-700' 
                                  : 'bg-gray-100 text-gray-500'
                              }`}
                            >
                              {feature.type}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Integration Benefits */}
                <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
                  <CardContent className="p-6">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Zap className="h-5 w-5 text-purple-600" />
                      Integration Benefits
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-start gap-2">
                        <Shield className="h-4 w-4 text-green-600 mt-0.5" />
                        <div>
                          <div className="font-medium">Secure Sync</div>
                          <div className="text-gray-600">End-to-end encryption</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <TrendingUp className="h-4 w-4 text-blue-600 mt-0.5" />
                        <div>
                          <div className="font-medium">Real-time Updates</div>
                          <div className="text-gray-600">Automatic data sync</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Users className="h-4 w-4 text-purple-600 mt-0.5" />
                        <div>
                          <div className="font-medium">Team Collaboration</div>
                          <div className="text-gray-600">Share with colleagues</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold">Export History</h3>
                    <p className="text-gray-600">Track all your exports and their performance</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Filter className="h-4 w-4 mr-1" />
                      Filter
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-1" />
                      Export History
                    </Button>
                  </div>
                </div>

                {exports.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <History className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No exports yet. Create your first export from the Templates tab!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {exports.map(exp => (
                      <Card key={exp.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="text-2xl">{exp.template.icon}</div>
                              <div>
                                <h4 className="font-medium">{exp.name}</h4>
                                <div className="text-sm text-gray-600 flex items-center gap-4">
                                  <span>{new Date(exp.createdAt).toLocaleString()}</span>
                                  <span>→ {exp.destination.target}</span>
                                  {exp.analytics && (
                                    <span className="flex items-center gap-1">
                                      <Eye className="h-3 w-3" />
                                      {exp.analytics.views} views
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              {exp.status === 'processing' && (
                                <div className="flex items-center gap-2">
                                  <Loader className="h-4 w-4 animate-spin text-blue-600" />
                                  <div className="w-24 bg-gray-200 rounded-full h-2">
                                    <div 
                                      className="bg-blue-600 h-2 rounded-full transition-all"
                                      style={{ width: `${exp.progress || 0}%` }}
                                    />
                                  </div>
                                  <span className="text-sm text-gray-600">{Math.round(exp.progress || 0)}%</span>
                                </div>
                              )}

                              {exp.status === 'completed' && (
                                <div className="flex items-center gap-2">
                                  <Check className="h-4 w-4 text-green-600" />
                                  <span className="text-sm text-green-600">Completed</span>
                                </div>
                              )}

                              {exp.status === 'failed' && (
                                <div className="flex items-center gap-2">
                                  <AlertCircle className="h-4 w-4 text-red-600" />
                                  <span className="text-sm text-red-600">Failed</span>
                                </div>
                              )}

                              <div className="flex gap-1">
                                {exp.shareLink && (
                                  <Button size="sm" variant="outline">
                                    <ExternalLink className="h-4 w-4" />
                                  </Button>
                                )}
                                <Button size="sm" variant="outline">
                                  <Download className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'scheduling' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold">Automatic Backups</h3>
                  <p className="text-gray-600">Schedule regular exports to your favorite cloud services</p>
                </div>

                <Card className="border-dashed border-2 border-gray-300 hover:border-blue-400 transition-colors">
                  <CardContent className="p-8 text-center">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h4 className="font-medium mb-2">Create Your First Backup Schedule</h4>
                    <p className="text-gray-600 mb-4">Automatically export your data on a recurring basis</p>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      New Backup Schedule
                    </Button>
                  </CardContent>
                </Card>

                {/* Backup Schedule Examples */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="bg-blue-600 text-white p-2 rounded-lg">
                          <Calendar className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="font-medium">Monthly Tax Report</h4>
                          <p className="text-sm text-gray-600">Every 1st of the month</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">📊</span>
                          <span className="text-sm">Google Sheets</span>
                        </div>
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-50 border-green-200">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="bg-green-600 text-white p-2 rounded-lg">
                          <Shield className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="font-medium">Weekly Backup</h4>
                          <p className="text-sm text-gray-600">Every Sunday at 2 AM</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">📁</span>
                          <span className="text-sm">Dropbox</span>
                        </div>
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {activeTab === 'sharing' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold">Share & Collaborate</h3>
                  <p className="text-gray-600">Create shareable links, QR codes, and collaborate with your team</p>
                </div>

                {/* Quick Share */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Share2 className="h-5 w-5" />
                      Quick Share
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-3">
                      <Button className="flex-1 flex items-center gap-2">
                        <Link2 className="h-4 w-4" />
                        Generate Share Link
                      </Button>
                      <Button variant="outline" className="flex items-center gap-2">
                        <QrCode className="h-4 w-4" />
                        QR Code
                      </Button>
                      <Button variant="outline" className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        Email
                      </Button>
                    </div>
                    
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Globe className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-medium">Recent Share Link</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input 
                          value="https://expensetracker.app/share/abc123xyz" 
                          readOnly 
                          className="flex-1 text-sm"
                        />
                        <Button size="sm" variant="outline">Copy</Button>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-600">
                        <span>👥 12 views</span>
                        <span>⬇️ 3 downloads</span>
                        <span>🕐 Expires in 7 days</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Collaboration Features */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="text-center">
                    <CardContent className="p-6">
                      <Smartphone className="h-8 w-8 text-blue-600 mx-auto mb-3" />
                      <h4 className="font-medium mb-2">Mobile Sharing</h4>
                      <p className="text-sm text-gray-600">QR codes for instant mobile access</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="text-center">
                    <CardContent className="p-6">
                      <Users className="h-8 w-8 text-green-600 mx-auto mb-3" />
                      <h4 className="font-medium mb-2">Team Access</h4>
                      <p className="text-sm text-gray-600">Invite colleagues to view reports</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="text-center">
                    <CardContent className="p-6">
                      <TrendingUp className="h-8 w-8 text-purple-600 mx-auto mb-3" />
                      <h4 className="font-medium mb-2">View Analytics</h4>
                      <p className="text-sm text-gray-600">Track who&apos;s accessing your data</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};